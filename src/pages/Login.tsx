import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(email, password);
      if (success) {
        // Always navigate to dashboard after successful login
        navigate('/dashboard');
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Glassmorphism CSS */}
      <style>{`
        :root {
          --white: rgba(137, 6, 6, 0.85);
          --red: #86261bff;
        }

      body {
  /* Replace the linear gradient with this background image setup */
  background: url('https://ambrumsolutions.com/assets/images/homepage.png') no-repeat center center fixed;
  background-size: cover; /* Ensures the image covers the entire viewport without distortion */
  height: 100vh;
  font-family: 'Montserrat', sans-serif;
  margin: 0;
  
  /* Optional: Add a subtle dark overlay for better text readability if the image is busy/light */
  /* Uncomment the line below and comment out the 'background' line above if needed */
  /* background: linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://example.com/your-background-image.jpg') no-repeat center center fixed; */
}


        .container {
          position: absolute;
          transform: translate(-50%, -50%);
          top: 50%;
          left: 50%;
          width: 600px; 
        }

        form {
          background: rgba(230, 218, 218, 0.3);
          padding: 3em;
          height: auto;
          border-radius: 20px;
          border-left: 1px solid var(--white);
          border-top: 1px solid var(--white);
          backdrop-filter: blur(10px);
          box-shadow: 20px 20px 40px -6px rgba(0, 0, 0, 0.2);
          text-align: center;
          position: relative;
          transition: all 0.2s ease-in-out;
        }

        .logo {
          max-width: 90px;
          margin: 0 auto 15px auto;
          display: block;
          border-radius: 10px;
        }

        form p {
          font-weight: 600;
          color: #550909ff;
          font-size: 1.6rem;
          margin-top: 0;
          margin-bottom: 30px;
          text-shadow: 2px 2px 6px rgba(0,0,0,0.3);
        }

        form input {
          background: transparent;
          width: 300px;
          padding: 1em;
          margin-bottom: 1.5em;
          border: none;
          border-left: 1px solid var(--white);
          border-top: 1px solid var(--white);
          border-radius: 50px;
          backdrop-filter: blur(5px);
          box-shadow: 4px 4px 60px rgba(0, 0, 0, 0.2);
          color: #580d0dff;
          font-weight: 500;
          transition: all 0.2s ease-in-out;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        form input::placeholder {
          color: #670f0fff;
          font-weight: 400;
        }

        form input[type="submit"] {
          margin-top: 10px;
          width: 160px;
          font-size: 1rem;
          cursor: pointer;
          background: var(--red);
          color: #ebddddff;
          font-weight: bold;
          border: none;
          transition: background 0.3s ease-in-out;
        }

        form input[type="submit"]:hover {
          background: #d1b9b4ff;
        }

        .drop {
          background: var(--white);
          backdrop-filter: blur(10px);
          border-radius: 10px;
          border-left: 1px solid var(--white);
          border-top: 1px solid var(--white);
          box-shadow: 10px 10px 60px -8px rgba(0,0,0,0.2);
          position: absolute;
          transition: all 0.2s ease;
        }

        .drop-1 { height: 80px; width: 80px; top: -20px; left: -40px; z-index: -1; }
        .drop-2 { height: 80px; width: 80px; bottom: -30px; right: -10px; }
        .drop-3 { height: 100px; width: 100px; bottom: 120px; right: -50px; z-index: -1; }
        .drop-4 { height: 120px; width: 120px; top: -60px; right: -60px; }
        .drop-5 { height: 60px; width: 60px; bottom: 170px; left: 90px; z-index: -1; }

        a,
        input:focus,
        select:focus,
        textarea:focus,
        button:focus {
          outline: none;
        }
      `}</style>

      <div className="container">
        <form onSubmit={handleSubmit}>
          {/* ✅ Logo added here */}
          <img
            src="data:image/jpeg;base64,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"
            alt="Company Logo"
            className="logo"
          />
                                                                                                                 
          <p>HRMS Login</p>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#631d1dc7',
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p style={{ color: '#631d1dc7', fontSize: '1rem' }}>{error}</p>}

          <input type="submit" value={loading ? 'Signing in...' : 'Sign In'} />
        </form>

        {/* Floating blur drops */}
        <div className="drop drop-1"></div>
        <div className="drop drop-2"></div>
        <div className="drop drop-3"></div>
        <div className="drop drop-4"></div>
        <div className="drop drop-5"></div>
      </div>
    </>
  );
};
