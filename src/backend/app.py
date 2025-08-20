from flask import Flask, request, jsonify
import bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, get_jwt_identity
)
from flask_cors import CORS
from pymongo import MongoClient

# -------------------------
# Flask and JWT setup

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
# Replace with your real MongoDB Atlas connection string
client = MongoClient("mongodb+srv://database001:database123@cluster001.ptbnw11.mongodb.net/?retryWrites=true&w=majority&appName=Cluster001")

# Select database and collection
db = client["database001"]          # database name
users_collection = db["usersdata"] # collection name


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

    # Find user in DB
    user = users_collection.find_one({"email": email})
    if user is None:
        return jsonify({"message": "User not found"}), 404

    # Check password
    if bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
        identity = {
            "email": user["email"],
            "role": user["role"],
            "name": user.get("name", user["email"].split('@')[0])
        }
        access_token = create_access_token(identity=identity)

        return jsonify({
            "message": "Login successful",
            "access_token": access_token,
            "user": identity
        }), 200
    else:
        return jsonify({"message": "Invalid password"}), 401


# -------------------------
# Protected Profile Route
# -------------------------
@app.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    current_user = get_jwt_identity()  # dict with email, role, name
    return jsonify({
        "message": f"Hello {current_user['name']}, you are logged in as {current_user['role']}!"
    })


# -------------------------
# Register Route
# -------------------------
@app.route('/register', methods=['POST'])
def register():
    """
    Registers a new user.
    Expects: { "email": "", "password": "", "role": "employee", "name": "" }
    """
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "employee")
    name = data.get("name", email.split('@')[0])

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    # Check if user exists
    if users_collection.find_one({"email": email}):
        return jsonify({"message": "User already exists"}), 400

    # Hash password
    hashed_pw = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    # Insert into DB
    users_collection.insert_one({
        "email": email,
        "password": hashed_pw,
        "role": role,
        "name": name
    })

    return jsonify({"message": "User registered successfully!"}), 201


# -------------------------
# Run Flask
# -------------------------
if __name__ == '__main__':
    app.run(debug=True)
