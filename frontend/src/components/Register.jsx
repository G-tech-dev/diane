import { useState } from "react";
import api from "../api";
import { User, Lock, ShoppingCart, ArrowRight, Sparkles, Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  // ===================== STATE =====================
  const [form, setForm] = useState({
    UserName: "",
    Password: "",
    ConfirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState(0);

  // ===================== PASSWORD STRENGTH =====================
  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 4) strength++;
    if (password.length >= 6) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return Math.min(strength, 4);
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setForm({ ...form, Password: newPassword });
    setPasswordStrength(checkPasswordStrength(newPassword));
  };

  // ===================== HANDLE REGISTER =====================
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (form.UserName.length < 3) {
      setError("Username must be at least 3 characters long");
      setLoading(false);
      return;
    }

    if (form.Password.length < 4) {
      setError("Password must be at least 4 characters long");
      setLoading(false);
      return;
    }

    if (form.Password !== form.ConfirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await api.post("/auth/register", {
        UserName: form.UserName,
        Password: form.Password
      });

      alert("Account created successfully! Please login.");
      navigate("/");
    } catch (err) {
      console.error("Registration error:", err);
      setError(
        err.response?.data?.msg || "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getStrengthColor = () => {
    const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
    return colors[passwordStrength - 1] || 'bg-gray-500';
  };

  const getStrengthText = () => {
    const texts = ['Weak', 'Fair', 'Good', 'Strong'];
    return texts[passwordStrength - 1] || 'Very Weak';
  };

  // ===================== UI =====================
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse delay-2000"></div>
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-md px-4 z-10">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden transform transition-all duration-500 hover:scale-105">
          
        

          {/* Content */}
          <div className="p-8 pt-12">
            {/* Title Section */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                Create Account
              </h2>
              <p className="text-white/60 mt-2 text-sm">
                Join SRMS today
              </p>
              <div className="flex items-center justify-center gap-2 mt-3">
                <Sparkles size={12} className="text-emerald-400" />
                <p className="text-white/40 text-xs">Start managing your sales</p>
                <Sparkles size={12} className="text-emerald-400" />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-500/20 border-l-4 border-red-500 p-4 rounded-lg animate-shake">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleRegister} className="space-y-5">
              {/* Username Field */}
              <div className="relative">
                <div className={`relative transition-all duration-300 ${focusedField === 'username' ? 'transform scale-105' : ''}`}>
                  <User className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-300 ${
                    focusedField === 'username' ? 'text-emerald-400' : 'text-white/40'
                  }`} size={18} />
                  <input
                    type="text"
                    placeholder="Username (min. 3 characters)"
                    className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 outline-none focus:border-emerald-400 transition-all duration-300"
                    value={form.UserName}
                    onFocus={() => setFocusedField('username')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => setForm({ ...form, UserName: e.target.value })}
                    required
                    minLength="3"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="relative">
                <div className={`relative transition-all duration-300 ${focusedField === 'password' ? 'transform scale-105' : ''}`}>
                  <Lock className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-300 ${
                    focusedField === 'password' ? 'text-emerald-400' : 'text-white/40'
                  }`} size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password (min. 4 characters)"
                    className="w-full pl-12 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 outline-none focus:border-emerald-400 transition-all duration-300"
                    value={form.Password}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    onChange={handlePasswordChange}
                    required
                    minLength="4"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                
                {/* Password Strength Indicator */}
                {form.Password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                            level <= passwordStrength ? getStrengthColor() : 'bg-white/20'
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`text-xs ${passwordStrength > 0 ? 'text-white/60' : 'text-white/40'}`}>
                      Password Strength: <span className={passwordStrength > 0 ? getStrengthColor().replace('bg-', 'text-') : 'text-white/40'}>
                        {getStrengthText()}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className="relative">
                <div className={`relative transition-all duration-300 ${focusedField === 'confirm' ? 'transform scale-105' : ''}`}>
                  <Lock className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-300 ${
                    focusedField === 'confirm' ? 'text-emerald-400' : 'text-white/40'
                  }`} size={18} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm Password"
                    className="w-full pl-12 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 outline-none focus:border-emerald-400 transition-all duration-300"
                    value={form.ConfirmPassword}
                    onFocus={() => setFocusedField('confirm')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => setForm({ ...form, ConfirmPassword: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                
                {/* Password Match Indicator */}
                {form.ConfirmPassword.length > 0 && (
                  <div className="mt-2">
                    <p className={`text-xs flex items-center gap-1 ${
                      form.Password === form.ConfirmPassword ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {form.Password === form.ConfirmPassword ? (
                        <>
                          <CheckCircle size={12} /> Passwords match
                        </>
                      ) : (
                        <>
                          <XCircle size={12} /> Passwords do not match
                        </>
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="relative group w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 overflow-hidden"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating account...
                    </>
                  ) : (
                    <>
                      Register
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-6 text-center">
              <p className="text-white/60 text-sm">
                Already have an account?{" "}
                <Link 
                  className="text-teal-400 hover:text-teal-300 font-semibold transition-colors inline-flex items-center gap-1 group" 
                  to="/"
                >
                  Login here
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </p>
            </div>

           
          </div>
        </div>

        {/* Footer Decoration */}
        <div className="text-center mt-6">
          <p className="text-white/30 text-xs">Secure Registration • Data Protected</p>
        </div>
      </div>
    </div>
  );
}