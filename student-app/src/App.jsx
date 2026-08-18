import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "./api";

const emptyProfile = {
  name: "", fatherName: "", motherName: "", mobile: "",
  address: "", city: "", state: "", admissionClass: ""
};

function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const path = mode === "login" ? "/auth/student/login" : "/auth/student/signup";
      const { data } = await api.post(path, form);
      localStorage.setItem("student_token", data.token);
      navigate("/profile");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-6 text-sm font-semibold">🌟 Training School</div>
        <div className="grid md:grid-cols-2 rounded-2xl overflow-hidden shadow-xl bg-white">
          <div className="bg-slate-800 text-white p-8">
            <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome Back" : "Create Account"}</h1>
            <p className="mt-2 text-slate-300">Student portal</p>
          </div>
          <form onSubmit={submit} className="p-8 space-y-4">
            <input className="w-full border rounded-lg p-3" placeholder="Email"
              value={form.email} onChange={e => setForm({...form, email:e.target.value})} />
            <input className="w-full border rounded-lg p-3" type="password" placeholder="Password"
              value={form.password} onChange={e => setForm({...form, password:e.target.value})} />
            {error && <p className="text-red-600 text-sm">{error}</p>}
            <button className="w-full bg-slate-800 text-white rounded-lg p-3 font-semibold">
              {mode === "login" ? "Login" : "Sign Up"}
            </button>
            <button type="button" onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="w-full text-sm text-blue-600">
              {mode === "login" ? "Don't have an account? Sign up" : "Already have an account? Login"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function Profile() {
  const [profile, setProfile] = useState(emptyProfile);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/student/profile")
      .then(({data}) => setProfile(data || emptyProfile))
      .catch(() => {
        localStorage.removeItem("student_token");
        navigate("/");
      });
  }, [navigate]);

  function logout() {
    localStorage.removeItem("student_token");
    navigate("/");
  }

  async function save(e) {
    e.preventDefault();
    try {
      const { data } = await api.put("/student/profile", profile);
      setProfile(data);
      setEditing(false);
      setMessage("Profile saved successfully.");
      setTimeout(() => setMessage(""), 2500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save profile");
    }
  }

  return (
    <main className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div><div className="font-semibold">🌟 Training School</div><div className="text-sm text-slate-500">Student Profile</div></div>
          <button onClick={logout} className="text-sm text-red-600">Logout</button>
        </header>

        <div className="bg-slate-800 text-white rounded-t-2xl p-6">
          <h1 className="text-2xl font-bold">{editing ? "Edit Student Profile" : "Student Profile"}</h1>
          <p className="text-slate-300">Personal and academic information</p>
        </div>

        <form onSubmit={save} className="bg-white rounded-b-2xl shadow p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Full Name" value={profile.name} disabled={!editing} onChange={v => setProfile({...profile,name:v})}/>
            <Field label="Mobile Number" value={profile.mobile} disabled={!editing} onChange={v => setProfile({...profile,mobile:v})}/>
            <Field label="Father's Name" value={profile.fatherName} disabled={!editing} onChange={v => setProfile({...profile,fatherName:v})}/>
            <Field label="Mother's Name" value={profile.motherName} disabled={!editing} onChange={v => setProfile({...profile,motherName:v})}/>
            <Field label="Address" value={profile.address} disabled={!editing} onChange={v => setProfile({...profile,address:v})}/>
            <Field label="City" value={profile.city} disabled={!editing} onChange={v => setProfile({...profile,city:v})}/>
            <Field label="State" value={profile.state} disabled={!editing} onChange={v => setProfile({...profile,state:v})}/>
            <label className="space-y-1 text-sm">
              <span>Admission Class</span>
              <select disabled={!editing} className="w-full border rounded-lg p-3 disabled:bg-slate-50"
                value={profile.admissionClass || ""} onChange={e => setProfile({...profile,admissionClass:e.target.value})}>
                <option value="">Select class</option>
                {["LKG","UKG",...Array.from({length:12},(_,i)=>String(i+1))].map(c => <option key={c}>{c}</option>)}
              </select>
            </label>
          </div>

          {message && <p className="mt-4 text-sm">{message}</p>}
          <div className="flex justify-end gap-3 mt-6">
            {editing ? (
              <>
                <button type="button" onClick={() => setEditing(false)} className="border rounded-lg px-4 py-2">Cancel</button>
                <button className="bg-blue-600 text-white rounded-lg px-4 py-2">Save Changes</button>
              </>
            ) : (
              <button type="button" onClick={() => setEditing(true)} className="bg-blue-600 text-white rounded-lg px-4 py-2">Edit Profile</button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

function Field({label, value, onChange, disabled}) {
  return <label className="space-y-1 text-sm">
    <span>{label}</span>
    <input disabled={disabled} className="w-full border rounded-lg p-3 disabled:bg-slate-50"
      value={value || ""} onChange={e => onChange(e.target.value)} />
  </label>;
}

function Protected() {
  return localStorage.getItem("student_token") ? <Profile /> : <Navigate to="/" replace />;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<AuthPage />} />
    <Route path="/profile" element={<Protected />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
