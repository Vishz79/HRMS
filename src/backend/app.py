from datetime import datetime
from flask import Flask, request, jsonify
import bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required,
    get_jwt_identity, get_jwt
)
from flask_cors import CORS
from pymongo import MongoClient

# -------------------------
# Flask and JWT setup

# -------------------------
# Flask app setup
# -------------------------
app = Flask(__name__)

# Updated CORS setup for full preflight support and credentials
CORS(
    app,
    supports_credentials=True,
    origins=["http://localhost:8080"],
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"]
)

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

    if bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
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
    return jsonify({
        "message": f"Hello {claims['name']}, you are logged in as {claims['role']} (email: {current_user_email})!"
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

    hashed_pw = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    users_collection.insert_one({
        "email": email,
        "password": hashed_pw,
        "role": role,
        "name": name
    })

    return jsonify({"message": "User registered successfully!"}), 201

# -------------------------
# Leave Application Route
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

        # Prepare leave application document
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
            "status": "Pending"
        }

        # Insert into MongoDB
        leave_collection.insert_one(leave_data)

        return jsonify({"message": "Leave application submitted successfully!"}), 201

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500

# -------------------------
# Run Flask
# -------------------------
if __name__ == '__main__':
    app.run(debug=True)