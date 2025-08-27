from flask import Flask, request, jsonify
import bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, get_jwt_identity
)
from flask_cors import CORS
from pymongo import MongoClient

# -------------------------
# Flask app setup
# -------------------------
app = Flask(__name__)
CORS(app)

app.config['JWT_SECRET_KEY'] = 'your-secret-key'  # change this in production
jwt = JWTManager(app)

# -------------------------
# MongoDB Atlas Connection
# -------------------------
client = MongoClient("mongodb+srv://database001:database123@cluster001.ptbnw11.mongodb.net/?retryWrites=true&w=majority&appName=Cluster001")

# Select database and collection
db = client["database001"]           # database name
users_collection = db["usersdata"]   # users collection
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
        email = user["email"]
        role = user["role"].lower()
        name = user.get("name", user["email"].split('@')[0])
        access_token = create_access_token(
            identity={"email": email, "role": role, "name": name}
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
    current_user = get_jwt_identity()
    return jsonify({
        "message": f"Hello {current_user['name']}, you are logged in as {current_user['role']}!"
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
@app.route('/leave-application', methods=['POST'])
@jwt_required()
def leave_application():
    data = request.get_json()
    current_user = get_jwt_identity()  # ✅ FIX: Use this, not a mix of claims

    if not data.get("leaveType") or not data.get("fromDate") or not data.get("toDate") or not data.get("reason"):
        return jsonify({"message": "Missing required fields"}), 400

    leave_application = {
        **data,
        "user": current_user,
        "submittedAt": data.get("submittedAt") or None,
    }

    leave_collection.insert_one(leave_application)
    return jsonify({"message": "Leave application submitted successfully"}), 201


# -------------------------
# Run Flask
# -------------------------
if __name__ == '__main__':
    app.run(debug=True)
