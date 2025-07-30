from flask import Flask, request, jsonify
import bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, get_jwt_identity
)
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

app.config['JWT_SECRET_KEY'] = 'your-secret-key'
jwt = JWTManager(app)

# Temporary fake users with roles
fake_users = [
    {
        "email": "admin@hrms.com",
        "password": bcrypt.hashpw("password".encode('utf-8'), bcrypt.gensalt()).decode('utf-8'),
        "role": "super_admin",
        "name": "Super Admin"
    },
    {
        "email": "hr@hrms.com",
        "password": bcrypt.hashpw("password".encode('utf-8'), bcrypt.gensalt()).decode('utf-8'),
        "role": "hr_manager",
        "name": "HR Manager"
    },
    {
        "email": "pm@hrms.com",
        "password": bcrypt.hashpw("password".encode('utf-8'), bcrypt.gensalt()).decode('utf-8'),
        "role": "project_manager",
        "name": "Project Manager"
    },
    {
        "email": "supervisor@hrms.com",
        "password": bcrypt.hashpw("password".encode('utf-8'), bcrypt.gensalt()).decode('utf-8'),
        "role": "supervisor",
        "name": "Team Supervisor"
    },
    {
        "email": "employee@hrms.com",
        "password": bcrypt.hashpw("password".encode('utf-8'), bcrypt.gensalt()).decode('utf-8'),
        "role": "employee",
        "name": "John Employee"
    }
]
@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    user = next((u for u in fake_users if u['email'] == email), None)

    if user is None:
        return jsonify({"message": "User not found"}), 404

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
            "user": identity  # Return all user data
        }), 200
    else:
        return jsonify({"message": "Invalid password"}), 401

@app.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    current_user = get_jwt_identity()  # returns a dict with email and role
    return jsonify({
        "message": f"Hello {current_user['email']}, you are logged in as {current_user['role']}!"
    })

if __name__ == '__main__':
    app.run(debug=True)
