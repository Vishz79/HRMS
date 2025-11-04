from datetime import datetime
from flask import Flask, request, jsonify
import bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity, get_jwt
)
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import base64
from werkzeug.utils import secure_filename
import calendar

# -------------------------
# Flask app setup
# -------------------------
app = Flask(__name__)
# Enable CORS for development: allow credentials and common origins
CORS(app, supports_credentials=True, resources={r"/*": {"origins": "*"}})

# NOTE: move this to env in production
app.config['JWT_SECRET_KEY'] = 'your-secret-key'
# Optional: configure token expirations if desired, e.g.:
# from datetime import timedelta
# app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=30)
# app.config['JWT_REFRESH_TOKEN_EXPIRES'] = timedelta(days=30)

jwt = JWTManager(app)

# -------------------------
# MongoDB Atlas Connection
# -------------------------
client = MongoClient(
    "mongodb+srv://database001:database123@cluster001.ptbnw11.mongodb.net/?retryWrites=true&w=majority&appName=Cluster001"
)

db = client["database001"]
users_collection = db["usersdata"]
leave_collection = db["leave_applications"]
notifications_collection = db["notifications"]
teams_collection = db["teams"]
leave_policy_collection = db["leave_policy"]
holidays_collection = db["holidays"]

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

    # Ensure a leave policy exists (defaults)
    policy = leave_policy_collection.find_one({})
    if not policy:
        policy = {
            'annual': 14,
            'sick_unlimited': True,
            'casual': 7
        }
        leave_policy_collection.insert_one(policy)

    # Compute initial leave balances for non-admin users
    default_balances = {}
    if role not in ['super_admin', 'hr_manager']:
        default_balances = {
            'annual': policy.get('annual', 14),
            'sick': None if policy.get('sick_unlimited', True) else policy.get('sick_limit', None),
            'casual': policy.get('casual', 7),
        }

    user_doc = {
        "email": email,
        "password": hashed_pw,
        "role": role,
        "name": name,
    }
    if default_balances:
        user_doc['leaveBalances'] = default_balances

    users_collection.insert_one(user_doc)

    return jsonify({"message": "User registered successfully!"}), 201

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
        role = user.get("role", "employee").lower()
        name = user.get("name", email.split('@')[0])

        access_token = create_access_token(
            identity=email,
            additional_claims={"role": role, "name": name}
        )
        refresh_token = create_refresh_token(
            identity=email,
            additional_claims={"role": role, "name": name}
        )

        return jsonify({
            "message": "Login successful",
            "access_token": access_token,
            "refresh_token": refresh_token,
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
        "user": {
            "email": current_user_email,
            "role": claims.get("role", "employee"),
            "name": claims.get("name", "")
        }
    })

# -------------------------
# Get user profile
# -------------------------
@app.route('/user-profile', methods=['GET'])
@jwt_required()
def get_user_profile():
    email = get_jwt_identity()
    user = users_collection.find_one({"email": email}, {"password": 0})
    if not user:
        return jsonify({"message": "User not found"}), 404

    if "profile_image" in user and user["profile_image"]:
        profile_image = user["profile_image"]
    else:
        profile_image = None

    # ensure leaveBalances exists on user; if not, create with policy defaults
    if 'leaveBalances' not in user:
        policy = leave_policy_collection.find_one({}) or {}
        default_balances = {
            'annual': policy.get('annual', 14),
            'casual': policy.get('casual', 7),
            'sick': None if policy.get('sick_unlimited', True) else policy.get('sick_limit', None)
        }
        users_collection.update_one({'email': email}, {'$set': {'leaveBalances': default_balances}})
        # merge into user object for response
        user['leaveBalances'] = default_balances

    user["_id"] = str(user["_id"])
    user["profile_image"] = profile_image
    return jsonify(user), 200

# -------------------------
# Update user profile
# -------------------------
@app.route('/user-profile', methods=['PUT'])
@jwt_required()
def update_user_profile():
    email = get_jwt_identity()
    data = request.get_json(force=True, silent=True)
    if not data:
        return jsonify({"message": "No data provided"}), 400

    allowed_fields = ["name", "phone", "department"]
    update_data = {k: v for k, v in data.items() if k in allowed_fields}
    if not update_data:
        return jsonify({"message": "No valid fields to update"}), 400

    result = users_collection.update_one({"email": email}, {"$set": update_data})
    if result.matched_count == 0:
        return jsonify({"message": "User not found"}), 404

    return jsonify({"message": "Profile updated successfully"}), 200

# -------------------------
# Upload profile image
# -------------------------
@app.route('/user-profile/photo', methods=['POST'])
@jwt_required()
def upload_profile_photo():
    try:
        email = get_jwt_identity()
        if 'profileImage' not in request.files:
            return jsonify({"message": "No file part named 'profileImage'"}), 400

        file = request.files['profileImage']
        if file.filename == '':
            return jsonify({"message": "No selected file"}), 400

        filename = secure_filename(file.filename)
        mime_type = file.mimetype or "application/octet-stream"
        file_bytes = file.read()
        encoded = base64.b64encode(file_bytes).decode('utf-8')
        data_url = f"data:{mime_type};base64,{encoded}"

        result = users_collection.update_one(
            {"email": email},
            {"$set": {
                "profile_image": data_url,
                "profile_image_filename": filename,
                "profile_image_updatedAt": datetime.utcnow().isoformat()
            }}
        )
        if result.matched_count == 0:
            return jsonify({"message": "User not found"}), 404

        return jsonify({"message": "Profile image uploaded", "profile_image": data_url}), 200

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500

# -------------------------
# Get all users (admin only)
# -------------------------
@app.route("/users", methods=["GET"])
@jwt_required()
def get_users():
    claims = get_jwt()
    # allow project managers to list users so they can create teams
    if claims.get("role") not in ["super_admin", "hr_manager", "project_manager"]:
        return jsonify({"message": "Access denied"}), 403

    users = list(users_collection.find({}, {"password": 0}))
    for u in users:
        u["_id"] = str(u["_id"])
    return jsonify(users), 200


@app.route('/teams', methods=['POST'])
@jwt_required()
def create_team():
    try:
        claims = get_jwt()
        role = claims.get('role')
        creator = get_jwt_identity()

        # only project managers or hr_manager can create a team
        if role not in ['project_manager', 'hr_manager']:
            return jsonify({'message': 'Access denied'}), 403

        data = request.get_json(force=True)
        name = data.get('name')
        members = data.get('members', [])
        if not name:
            return jsonify({'message': 'Team name required'}), 400

        team = {
            'name': name,
            'members': members,
            'createdBy': creator,
            'createdAt': datetime.utcnow().isoformat()
        }
        res = teams_collection.insert_one(team)
        team['_id'] = str(res.inserted_id)
        return jsonify(team), 201
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


@app.route('/teams', methods=['GET'])
@jwt_required()
def list_teams():
    try:
        claims = get_jwt()
        role = claims.get('role')
        email = get_jwt_identity()

        if role in ['super_admin', 'hr_manager']:
            teams = list(teams_collection.find({}))
        elif role == 'project_manager':
            teams = list(teams_collection.find({'createdBy': email}))
        else:
            # employees see teams they belong to
            teams = list(teams_collection.find({'members': {'$in': [email]}}))

        for t in teams:
            t['_id'] = str(t['_id'])
        return jsonify(teams), 200
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


@app.route('/teams/<team_id>', methods=['DELETE'])
@jwt_required()
def delete_team(team_id):
    try:
        claims = get_jwt()
        role = claims.get('role')
        actor = get_jwt_identity()

        team = teams_collection.find_one({'_id': ObjectId(team_id)})
        if not team:
            return jsonify({'message': 'Team not found'}), 404

        # hr_manager and super_admin can delete any team
        if role in ['hr_manager', 'super_admin']:
            teams_collection.delete_one({'_id': ObjectId(team_id)})
            return jsonify({'message': 'Team deleted'}), 200

        # project_manager can delete teams they created
        if role == 'project_manager' and team.get('createdBy') == actor:
            teams_collection.delete_one({'_id': ObjectId(team_id)})
            return jsonify({'message': 'Team deleted'}), 200

        return jsonify({'message': 'Access denied'}), 403
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


@app.route('/users/status/today', methods=['GET'])
@jwt_required()
def users_status_today():
    try:
        # return list of users with attendance and leave flag for today
        today = datetime.utcnow().strftime('%Y-%m-%d')
        # attendance records
        records = list(db.attendance.find({'date': today}))
        checked_in = {r['employeeId']: r for r in records}

        # leaves for today
        leaves = list(leave_collection.find({
            'fromDate': {'$lte': today},
            'toDate': {'$gte': today},
            'finalStatus': 'Approved'
        }))
        on_leave = set(l['user_email'] for l in leaves)

        # basic user list
        users = list(users_collection.find({}, {'password': 0}))
        out = []
        for u in users:
            u['_id'] = str(u['_id'])
            email = u.get('email')
            out.append({
                'email': email,
                'name': u.get('name'),
                'role': u.get('role'),
                'checkedIn': email in checked_in,
                'onLeave': email in on_leave
            })

        return jsonify(out), 200
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


# -------------------------
# Leave Policy & Holidays
# -------------------------

@app.route('/leave-policy', methods=['GET'])
@jwt_required()
def get_leave_policy():
    try:
        policy = leave_policy_collection.find_one({}, {'_id': 0})
        if not policy:
            # default
            policy = {
                'annual': 14,
                'sick_unlimited': True,
                'casual': 7,
                'maternity': 90,
                'paternity': 14,
                'monthly_alloc_from_working_days': True
            }
        return jsonify(policy), 200
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


@app.route('/leave-policy', methods=['PUT'])
@jwt_required()
def update_leave_policy():
    try:
        claims = get_jwt()
        if claims.get('role') not in ['hr_manager', 'super_admin']:
            return jsonify({'message': 'Access denied'}), 403

        data = request.get_json(force=True)
        if not data:
            return jsonify({'message': 'No data provided'}), 400

        leave_policy_collection.update_one({}, {'$set': data}, upsert=True)
        return jsonify({'message': 'Policy updated'}), 200
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


@app.route('/holidays', methods=['GET'])
@jwt_required()
def list_holidays():
    try:
        holidays = list(holidays_collection.find({}))
        for h in holidays:
            h['_id'] = str(h['_id'])
        return jsonify(holidays), 200
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


@app.route('/holidays', methods=['POST'])
@jwt_required()
def add_holiday():
    try:
        claims = get_jwt()
        if claims.get('role') not in ['hr_manager', 'super_admin']:
            return jsonify({'message': 'Access denied'}), 403
        data = request.get_json(force=True)
        if not data or not data.get('date') or not data.get('name'):
            return jsonify({'message': 'date and name required'}), 400
        holidays_collection.insert_one({'date': data.get('date'), 'name': data.get('name')})
        return jsonify({'message': 'Holiday added'}), 201
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500


@app.route('/holidays/<hid>', methods=['DELETE'])
@jwt_required()
def delete_holiday(hid):
    try:
        claims = get_jwt()
        if claims.get('role') not in ['hr_manager', 'super_admin']:
            return jsonify({'message': 'Access denied'}), 403
        holidays_collection.delete_one({'_id': ObjectId(hid)})
        return jsonify({'message': 'Holiday removed'}), 200
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500

# -------------------------
# Leave Application Routes
# -------------------------
@app.route("/leave-application", methods=["POST"])
@jwt_required()
def leave_application():
    try:
        current_user_email = get_jwt_identity()
        claims = get_jwt()

        data = request.json
        if not data:
            return jsonify({"message": "Invalid request"}), 400

        # compute requested days if not provided
        half_day = data.get('halfDay', False)
        days = data.get('days')
        if days is None:
            try:
                from_date = datetime.strptime(data.get('fromDate'), '%Y-%m-%d')
                to_date = datetime.strptime(data.get('toDate'), '%Y-%m-%d')
                diff = (to_date - from_date).days
                if diff < 0:
                    return jsonify({'message': 'Invalid date range'}), 400
                days = 0.5 if half_day else diff + 1
            except Exception:
                return jsonify({'message': 'Invalid or missing dates'}), 400

        leave_type = data.get('leaveType')

        # server-side validation against balances for finite leave types
        user = users_collection.find_one({'email': current_user_email})
        balances = user.get('leaveBalances', {}) if user else {}

        # treat None as unlimited
        def has_enough(balance_key, req_days):
            val = balances.get(balance_key)
            if val is None:
                return True
            try:
                return float(val) >= float(req_days)
            except Exception:
                return False

        # map leaveType to balance key (only these three types)
        finite_map = {
            'annual': 'annual',
            'casual': 'casual',
            'sick': 'sick'
        }

        if leave_type in finite_map and leave_type != 'sick':
            bal_key = finite_map[leave_type]
            if not has_enough(bal_key, days):
                return jsonify({'message': f'Insufficient {leave_type} balance'}), 400

        leave_data = {
            "user_email": current_user_email,
            "user_name": claims.get("name"),
            "role": claims.get("role"),
            "leaveType": leave_type,
            "fromDate": data.get("fromDate"),
            "toDate": data.get("toDate"),
            "reason": data.get("reason"),
            "halfDay": half_day,
            "days": days,
            "submittedAt": datetime.utcnow().isoformat(),
            "approvals": {
                "supervisor": "Pending",
                "project_manager": "Pending",
                "hr_manager": "Pending"
            },
            "finalStatus": "Pending",
            "history": [],
            "updatedAt": datetime.utcnow().isoformat()
        }

        res = leave_collection.insert_one(leave_data)
        return jsonify({"message": "Leave application submitted successfully!", "id": str(res.inserted_id)}), 201

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500

@app.route("/leave-applications/pending", methods=["GET"])
@jwt_required()
def get_pending_leaves():
    claims = get_jwt()
    role = claims.get("role")

    if role not in ["supervisor", "project_manager", "hr_manager"]:
        return jsonify({"message": "Access denied"}), 403

    base_query = {"finalStatus": "Pending"}

    if role == "supervisor":
        query = {**base_query, "approvals.supervisor": "Pending"}
    elif role == "project_manager":
        query = {
            **base_query,
            "approvals.supervisor": "Approved",
            "approvals.project_manager": "Pending"
        }
    else:
        query = {
            **base_query,
            "approvals.supervisor": "Approved",
            "approvals.project_manager": "Approved",
            "approvals.hr_manager": "Pending"
        }

    leaves = list(leave_collection.find(query).sort("submittedAt", -1))
    for leave in leaves:
        leave["_id"] = str(leave["_id"])
    return jsonify(leaves), 200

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
        action = data.get("action")
        comment = data.get("comment", "")

        if action not in ["Approved", "Rejected"]:
            return jsonify({"message": "Invalid action"}), 400

        leave = leave_collection.find_one({"_id": ObjectId(leave_id)})
        if not leave:
            return jsonify({"message": "Leave not found"}), 404

        if leave.get("finalStatus") != "Pending":
            return jsonify({"message": f"Leave already {leave.get('finalStatus')}"}), 400

        if role == "project_manager" and leave["approvals"]["supervisor"] != "Approved":
            return jsonify({"message": "Supervisor must approve first"}), 400
        if role == "hr_manager" and (
            leave["approvals"]["supervisor"] != "Approved" or
            leave["approvals"]["project_manager"] != "Approved"
        ):
            return jsonify({"message": "Project Manager must approve first"}), 400

        if leave["approvals"][role] != "Pending":
            return jsonify({"message": f"This request is already {leave['approvals'][role]} by {role}"}), 400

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

        if action == "Rejected":
            updates["finalStatus"] = "Rejected"
            updates["rejectedBy"] = role
            updates["rejectedAt"] = datetime.utcnow().isoformat()
        else:
            new_approvals = leave["approvals"].copy()
            new_approvals[role] = "Approved"
            if all(v == "Approved" for v in new_approvals.values()):
                updates["finalStatus"] = "Approved"
                updates["approvedAt"] = datetime.utcnow().isoformat()

        leave_collection.update_one(
            {"_id": ObjectId(leave_id)},
            {
                "$set": updates,
                "$push": {"history": history_entry}
            }
        )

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
            # Deduct balances for finite leave types when fully approved
            try:
                lt = leave.get('leaveType')
                days = float(leave.get('days', 0))
                finite_map = {
                    'annual': 'annual',
                    'casual': 'casual',
                    'sick': 'sick'
                }
                # only deduct for finite types (annual, casual). Sick treated as unlimited when stored as None
                if lt in ['annual', 'casual']:
                    key = finite_map.get(lt)
                    user = users_collection.find_one({'email': leave.get('user_email')})
                    if user:
                        balances = user.get('leaveBalances', {})
                        current = balances.get(key)
                        # None means unlimited -> skip (shouldn't happen for annual/casual)
                        if current is not None:
                            try:
                                new_val = float(current) - days
                                if new_val < 0:
                                    new_val = 0
                                users_collection.update_one({'email': leave.get('user_email')}, {'$set': {f'leaveBalances.{key}': new_val}})
                            except Exception:
                                pass
            except Exception:
                pass

        return jsonify({"message": f"Leave {action} by {role}"}), 200

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500

# -------------------------
# Notifications
# -------------------------
def create_notification(user_email, type_, message, status="unread"):
    notifications_collection.insert_one({
        "user_email": user_email,
        "type": type_,
        "message": message,
        "status": status,
        "createdAt": datetime.utcnow().isoformat()
    })

@app.route("/notifications", methods=["GET"])
@jwt_required()
def get_notifications():
    email = get_jwt_identity()
    notifs = list(notifications_collection.find({"user_email": email}).sort("createdAt", -1))
    for n in notifs:
        n["_id"] = str(n["_id"])
    return jsonify(notifs), 200

# -------------------------
# My Leave Applications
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
# Dashboard Statistics Routes
# -------------------------
@app.route("/dashboard/stats", methods=["GET"])
@jwt_required()
def get_dashboard_stats():
    try:
        claims = get_jwt()
        role = claims.get("role")
        email = get_jwt_identity()
        
        stats = {}
        
        if role == "employee":
            # Get employee's leave applications count
            pending_leaves = leave_collection.count_documents({"user_email": email, "finalStatus": "Pending"})
            approved_leaves = leave_collection.count_documents({"user_email": email, "finalStatus": "Approved"})
            
            # Get notifications count
            unread_notifications = notifications_collection.count_documents({"user_email": email, "status": "unread"})
            
            stats = {
                "leave_balance": "18 days",  # This could be calculated from approved leaves
                "attendance": "22/23 days",  # Mock for now
                "pending_requests": str(pending_leaves),
                "notifications": str(unread_notifications)
            }
            
        elif role in ["supervisor", "project_manager"]:
            # Get pending approvals for this role
            if role == "supervisor":
                pending_approvals = leave_collection.count_documents({"approvals.supervisor": "Pending", "finalStatus": "Pending"})
            else:
                pending_approvals = leave_collection.count_documents({
                    "approvals.supervisor": "Approved", 
                    "approvals.project_manager": "Pending", 
                    "finalStatus": "Pending"
                })
            
            # Get team size (mock for now)
            team_size = users_collection.count_documents({"role": "employee"})
            
            stats = {
                "team_members": str(team_size),
                "pending_approvals": str(pending_approvals),
                "team_attendance": "92%",  # Mock
                "on_leave_today": "2"  # Mock
            }
            
        elif role == "hr_manager":
            # Get all employees count
            total_employees = users_collection.count_documents({})
            
            # Get leave requests count
            leave_requests = leave_collection.count_documents({"finalStatus": "Pending"})
            
            # Get new hires this month (mock for now)
            new_hires = 8
            
            stats = {
                "total_employees": str(total_employees),
                "new_hires": str(new_hires),
                "leave_requests": str(leave_requests),
                "performance_reviews": "15"  # Mock
            }
            
        elif role == "super_admin":
            # Get system-wide statistics
            total_users = users_collection.count_documents({})
            total_leaves = leave_collection.count_documents({})
            
            stats = {
                "system_users": str(total_users),
                "active_sessions": "156",  # Mock
                "system_alerts": "3",  # Mock
                "data_backup": "99.9%"  # Mock
            }
            
        return jsonify(stats), 200
        
    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500

@app.route("/dashboard/recent-activities", methods=["GET"])
@jwt_required()
def get_recent_activities():
    try:
        claims = get_jwt()
        role = claims.get("role")
        email = get_jwt_identity()
        
        activities = []
        
        if role == "employee":
            # Get recent leave applications
            recent_leaves = list(leave_collection.find(
                {"user_email": email}, 
                {"leaveType": 1, "finalStatus": 1, "submittedAt": 1}
            ).sort("submittedAt", -1).limit(3))
            
            for leave in recent_leaves:
                activities.append(f"{leave['leaveType']} - {leave['finalStatus']}")
                
        elif role in ["supervisor", "project_manager", "hr_manager"]:
            # Get recent approvals/actions
            recent_leaves = list(leave_collection.find(
                {}, 
                {"user_name": 1, "leaveType": 1, "finalStatus": 1, "history": 1}
            ).sort("updatedAt", -1).limit(4))
            
            for leave in recent_leaves:
                if leave.get('history'):
                    last_action = leave['history'][-1] if leave['history'] else {}
                    if last_action.get('by_role') == role:
                        activities.append(f"Processed {leave['user_name']}'s {leave['leaveType']}")
                
        # Fill with mock data if not enough activities
        while len(activities) < 4:
            if role == "employee":
                mock_activities = ["Profile updated", "Attendance marked", "New policy notification", "Training completed"]
            else:
                mock_activities = ["Team meeting scheduled", "Performance review completed", "Budget approved", "New hire onboarded"]
            activities.append(mock_activities[len(activities) % len(mock_activities)])
            
        return jsonify(activities[:4]), 200
        
    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500


# -------------------------
# Refresh (expects a refresh token)
# -------------------------
@app.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    try:
        identity = get_jwt_identity()
        claims = get_jwt()
        # re-issue a new access token based on current identity and claims
        new_token = create_access_token(identity=identity, additional_claims={
            'role': claims.get('role'),
            'name': claims.get('name')
        })
        return jsonify({'access_token': new_token}), 200
    except Exception as e:
        return jsonify({'message': f'Could not refresh token: {str(e)}'}), 500
    

# -------------------------
# Attendance Management
# -------------------------
@app.route('/attendance/checkin', methods=['POST'])
@jwt_required()
def check_in():
    # tolerate empty/non-JSON bodies from clients (no body needed)
    data = request.get_json(silent=True)
    employee_id = get_jwt_identity()
    today = datetime.now().strftime("%Y-%m-%d")

    existing = db.attendance.find_one({"employeeId": employee_id, "date": today})
    if existing:
        # idempotent: return OK if already checked in
        return jsonify({"message": "Already checked in for today"}), 200

    db.attendance.insert_one({
        "employeeId": employee_id,
        "date": today,
        "checkInTime": datetime.now().strftime("%H:%M"),
        "checkOutTime": None,
        "workedHours": None
    })
    return jsonify({"message": "Check-in successful", "date": today}), 200


@app.route('/attendance/checkout', methods=['POST'])
@jwt_required()
def check_out():
    # tolerate empty/non-JSON bodies from clients
    _ = request.get_json(silent=True)
    employee_id = get_jwt_identity()
    today = datetime.now().strftime("%Y-%m-%d")

    record = db.attendance.find_one({"employeeId": employee_id, "date": today})
    if not record:
        return jsonify({"message": "You haven't checked in today"}), 400
    if record.get("checkOutTime"):
        # idempotent: return OK when already checked out
        return jsonify({"message": "Already checked out for today"}), 200

    # compute worked hours properly by combining the stored date + time
    try:
        check_in_str = record.get("checkInTime")
        # expected stored format is "HH:MM"
        check_in_dt = datetime.strptime(f"{record.get('date')} {check_in_str}", "%Y-%m-%d %H:%M")
    except Exception:
        # fallback: parse only time (may give odd results across midnight)
        try:
            check_in_dt = datetime.strptime(record.get("checkInTime"), "%H:%M")
            # replace the year/month/day to today to be safer
            now = datetime.now()
            check_in_dt = check_in_dt.replace(year=now.year, month=now.month, day=now.day)
        except Exception:
            check_in_dt = datetime.now()

    check_out_time = datetime.now()
    worked_hours = round((check_out_time - check_in_dt).total_seconds() / 3600, 2)

    db.attendance.update_one(
        {"_id": record["_id"]},
        {"$set": {"checkOutTime": check_out_time.strftime("%H:%M"), "workedHours": worked_hours}}
    )
    return jsonify({"message": "Check-out successful", "workedHours": worked_hours}), 200


@app.route('/attendance/my', methods=['GET'])
@jwt_required()
def get_my_attendance():
    employee_id = get_jwt_identity()
    records = list(db.attendance.find({"employeeId": employee_id}, {"_id": 0}))
    return jsonify(records), 200



# -------------------------
# Run Flask
# -------------------------
if __name__ == '__main__':
    app.run(debug=True)
