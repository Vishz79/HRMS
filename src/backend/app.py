from datetime import datetime
from flask import Flask, request, jsonify
import bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required,
    get_jwt_identity, get_jwt
)
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId

# -------------------------
# Flask app setup
# -------------------------
app = Flask(__name__)
CORS(app)

app.config['JWT_SECRET_KEY'] = 'your-secret-key'  # 🔑 change this in production
jwt = JWTManager(app)

# -------------------------
# MongoDB Atlas Connection
# -------------------------
client = MongoClient("mongodb+srv://database001:database123@cluster001.ptbnw11.mongodb.net/?retryWrites=true&w=majority&appName=Cluster001")

# Select database and collection
db = client["database001"]            # database name
users_collection = db["usersdata"]    # users collection
leave_collection = db["leave_applications"]  # leave applications collection


# -------------------------
# Login Route
# -------------------------
@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    user = users_collection.find_one({"email": email})
    if user is None:
        return jsonify({"message": "User not found"}), 404

    stored_pw = user['password']
    if isinstance(stored_pw, str):
        stored_pw = stored_pw.encode('utf-8')
    if bcrypt.checkpw(password.encode('utf-8'), stored_pw):
        role = user["role"].lower()
        name = user.get("name", email.split('@')[0])

        # ✅ identity must be a string, extra data goes into additional_claims
        access_token = create_access_token(
            identity=email,
            additional_claims={"role": role, "name": name}
        )

        return jsonify({
            "message": "Login successful",
            "access_token": access_token,
            "user": {"email": email, "role": role, "name": name}
        }), 200
    else:
        return jsonify({"message": "Invalid password"}), 401


# -------------------------
# Protected Profile Route
# -------------------------
@app.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    current_user_email = get_jwt_identity()
    claims = get_jwt()
    # Return user object for frontend AuthContext
    return jsonify({
        "user": {
            "email": current_user_email,
            "role": claims.get("role", "employee"),
            "name": claims.get("name", "")
        }
    })


# -------------------------
# Register Route
# -------------------------
@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "employee").lower()
    name = data.get("name", email.split('@')[0])

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    if users_collection.find_one({"email": email}):
        return jsonify({"message": "User already exists"}), 400

    hashed_pw = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

    users_collection.insert_one({
        "email": email,
        "password": hashed_pw,
        "role": role,
        "name": name
    })

    return jsonify({"message": "User registered successfully!"}), 201

@app.route("/users", methods=["GET"])
@jwt_required()
def get_users():
    claims = get_jwt()
    if claims.get("role") not in ["super_admin", "hr_manager"]:
        return jsonify({"message": "Access denied"}), 403

    users = list(users_collection.find({}, {"password": 0}))  # exclude password
    for u in users:
        u["_id"] = str(u["_id"])
    return jsonify(users), 200


# -------------------------
# Leave Application Route (Create)
# -------------------------
@app.route("/leave-application", methods=["POST"])
@jwt_required()
def leave_application():
    try:
        current_user_email = get_jwt_identity()  # email string
        claims = get_jwt()  # role & name

        data = request.json
        if not data:
            return jsonify({"message": "Invalid request"}), 400

        # Prepare leave application document with multi-step approvals
        leave_data = {
            "user_email": current_user_email,
            "user_name": claims.get("name"),
            "role": claims.get("role"),
            "leaveType": data.get("leaveType"),
            "fromDate": data.get("fromDate"),
            "toDate": data.get("toDate"),
            "reason": data.get("reason"),
            "halfDay": data.get("halfDay", False),
            "days": data.get("days"),
            "submittedAt": datetime.utcnow().isoformat(),
            # Multi-step approvals
            "approvals": {
                "supervisor": "Pending",
                "project_manager": "Pending",
                "hr_manager": "Pending"
            },
            "finalStatus": "Pending",
            "history": [],  # audit trail of actions
            "updatedAt": datetime.utcnow().isoformat()
        }

        # Insert into MongoDB
        res = leave_collection.insert_one(leave_data)

        return jsonify({"message": "Leave application submitted successfully!", "id": str(res.inserted_id)}), 201

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500


# -------------------------
# Get Pending Leaves for the Logged-in Approver (Sequential)
# -------------------------
@app.route("/leave-applications/pending", methods=["GET"])
@jwt_required()
def get_pending_leaves():
    claims = get_jwt()
    role = claims.get("role")

    if role not in ["supervisor", "project_manager", "hr_manager"]:
        return jsonify({"message": "Access denied"}), 403

    base_query = {"finalStatus": "Pending"}

    # Enforce sequential visibility:
    if role == "supervisor":
        query = {**base_query, "approvals.supervisor": "Pending"}
    elif role == "project_manager":
        query = {
            **base_query,
            "approvals.supervisor": "Approved",
            "approvals.project_manager": "Pending"
        }
    else:  # hr_manager
        query = {
            **base_query,
            "approvals.supervisor": "Approved",
            "approvals.project_manager": "Approved",
            "approvals.hr_manager": "Pending"
        }

    leaves = list(leave_collection.find(query).sort("submittedAt", -1))

    # Serialize ObjectId
    for leave in leaves:
        leave["_id"] = str(leave["_id"])

    return jsonify(leaves), 200


# -------------------------
# Approve / Reject by role (Sequential & Finalize)
# -------------------------
@app.route("/leave-applications/<leave_id>/action", methods=["POST"])
@jwt_required()
def approve_or_reject(leave_id):
    try:
        claims = get_jwt()
        role = claims.get("role")
        actor_email = get_jwt_identity()
        actor_name = claims.get("name")

        if role not in ["supervisor", "project_manager", "hr_manager"]:
            return jsonify({"message": "Access denied"}), 403

        data = request.json or {}
        action = data.get("action")  # "Approved" or "Rejected"
        comment = data.get("comment", "")

        if action not in ["Approved", "Rejected"]:
            return jsonify({"message": "Invalid action"}), 400

        leave = leave_collection.find_one({"_id": ObjectId(leave_id)})
        if not leave:
            return jsonify({"message": "Leave not found"}), 404

        if leave.get("finalStatus") != "Pending":
            return jsonify({"message": f"Leave already {leave.get('finalStatus')}"}), 400

        # Enforce sequential order:
        if role == "project_manager" and leave["approvals"]["supervisor"] != "Approved":
            return jsonify({"message": "Supervisor must approve first"}), 400
        if role == "hr_manager" and (
            leave["approvals"]["supervisor"] != "Approved" or
            leave["approvals"]["project_manager"] != "Approved"
        ):
            return jsonify({"message": "Project Manager must approve first"}), 400

        if leave["approvals"][role] != "Pending":
            return jsonify({"message": f"This request is already {leave['approvals'][role]} by {role}"}), 400

        # Apply decision for this role
        updates = {
            f"approvals.{role}": action,
            "updatedAt": datetime.utcnow().isoformat()
        }

        history_entry = {
            "by_role": role,
            "by_email": actor_email,
            "by_name": actor_name,
            "action": action,
            "comment": comment,
            "at": datetime.utcnow().isoformat()
        }

        # If rejected at any stage -> final
        if action == "Rejected":
            updates["finalStatus"] = "Rejected"
            updates["rejectedBy"] = role
            updates["rejectedAt"] = datetime.utcnow().isoformat()
        else:
            # If all three approved -> finalize
            new_approvals = leave["approvals"].copy()
            new_approvals[role] = "Approved"
            if all(v == "Approved" for v in new_approvals.values()):
                updates["finalStatus"] = "Approved"
                updates["approvedAt"] = datetime.utcnow().isoformat()

        # Push history and set fields
        leave_collection.update_one(
            {"_id": ObjectId(leave_id)},
            {
                "$set": updates,
                "$push": {"history": history_entry}
            }
        )

        # 🔔 Notifications
        if action == "Rejected":
            create_notification(
                leave["user_email"],
                "Leave Request",
                f"Your leave request was REJECTED by {role.capitalize()} ({actor_name})"
            )
        elif updates.get("finalStatus") == "Approved":
            create_notification(
                leave["user_email"],
                "Leave Request",
                "Your leave request was APPROVED by HR Manager"
            )

        return jsonify({"message": f"Leave {action} by {role}"}), 200

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500

# -------------------------
# Notifications (for simplicity, stored in a separate collection)
# -------------------------
notifications_collection = db["notifications"]

# Helper: create notification
def create_notification(user_email, type_, message, status="unread"):
    notifications_collection.insert_one({
        "user_email": user_email,
        "type": type_,
        "message": message,
        "status": status,
        "createdAt": datetime.utcnow().isoformat()
    })

# Get my notifications
@app.route("/notifications", methods=["GET"])
@jwt_required()
def get_notifications():
    email = get_jwt_identity()
    notifs = list(notifications_collection.find({"user_email": email}).sort("createdAt", -1))
    for n in notifs:
        n["_id"] = str(n["_id"])
    return jsonify(notifs), 200



# -------------------------
# (Optional) Get my leave applications (for employees to see status)
# -------------------------
@app.route("/my-leave-applications", methods=["GET"])
@jwt_required()
def my_leave_applications():
    email = get_jwt_identity()
    leaves = list(leave_collection.find({"user_email": email}).sort("submittedAt", -1))
    for leave in leaves:
        leave["_id"] = str(leave["_id"])
    return jsonify(leaves), 200


# -------------------------
# Run Flask
# -------------------------
if __name__ == '__main__':
    app.run(debug=True)
