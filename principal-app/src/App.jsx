import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "./api";

function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "", principalCode: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const path = mode === "login" ? "/auth/principal/login" : "/auth/principal/signup";
      const { data } = await api.post(path, form);
      localStorage.setItem("principal_token", data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        <div className="mb-6 text-sm font-semibold">🌟 Training School</div>
        <div className="grid md:grid-cols-2 rounded-2xl overflow-hidden shadow-xl bg-white">
          <div className="bg-slate-800 text-white p-8">
            <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome Back" : "Create Principal Account"}</h1>
            <p className="mt-2 text-slate-300">Administrative portal</p>
          </div>
          <form onSubmit={submit} className="p-8 space-y-4">
            <input className="w-full border rounded-lg p-3" placeholder="Email"
              value={form.email} onChange={e => setForm({...form,email:e.target.value})}/>
            <input className="w-full border rounded-lg p-3" type="password" placeholder="Password"
              value={form.password} onChange={e => setForm({...form,password:e.target.value})}/>
            {mode === "signup" && <input className="w-full border rounded-lg p-3" placeholder="Principal Code"
              value={form.principalCode} onChange={e => setForm({...form,principalCode:e.target.value})}/>}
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

const empty = { name:"", fatherName:"", motherName:"", mobile:"", address:"", city:"", state:"", admissionClass:"" };

function Dashboard() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, byClass: [] });
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function load() {
    try {
      const [studentsRes, statsRes] = await Promise.all([
        api.get("/principal/students"),
        api.get("/principal/stats")
      ]);
      setStudents(studentsRes.data);
      setStats(statsRes.data);
    } catch {
      localStorage.removeItem("principal_token");
      navigate("/");
    }
  }

  useEffect(() => { load(); }, []);

  function logout() {
    localStorage.removeItem("principal_token");
    navigate("/");
  }

  function edit(student) {
    setSelected(student);
    setForm({
      name: student.name || "",
      fatherName: student.fatherName || "",
      motherName: student.motherName || "",
      mobile: student.mobile || "",
      address: student.address || "",
      city: student.city || "",
      state: student.state || "",
      admissionClass: student.admissionClass || ""
    });
  }

  async function save(e) {
    e.preventDefault();
    try {
      await api.put(`/principal/students/${selected._id}`, form);
      setSelected(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  }

  async function remove(id) {
    if (!confirm("Delete this student record?")) return;
    await api.delete(`/principal/students/${id}`);
    await load();
  }

  return (
    <main className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div><div className="font-semibold">🌟 Training School</div><div className="text-sm text-slate-500">Principal Dashboard</div></div>
          <button onClick={logout} className="text-sm text-red-600">Logout</button>
        </header>

        <h1 className="text-3xl font-bold">Student Dashboard</h1>
        <p className="text-slate-500 mb-6">Administrative overview of all students</p>

        <section className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="bg-slate-800 text-white rounded-xl p-4 font-semibold">Class Distribution</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-4">
            {stats.byClass.map(item => (
              <div key={item.class} className="border rounded-xl p-4">
                <div className="text-xs text-slate-500">Class</div>
                <div className="text-xl font-bold">{item.class}</div>
                <div className="text-sm">{item.count} student(s)</div>
              </div>
            ))}
            <div className="border rounded-xl p-4">
              <div className="text-xs text-slate-500">Total</div>
              <div className="text-xl font-bold">{stats.total}</div>
              <div className="text-sm">student(s)</div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="bg-slate-800 text-white p-4 font-semibold">All Students</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b">
                <th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Class</th><th className="p-4">Mobile</th><th className="p-4">Actions</th>
              </tr></thead>
              <tbody>
                {students.map(s => (
                  <tr key={s._id} className="border-b">
                    <td className="p-4">{s.name || "—"}</td>
                    <td className="p-4">{s.user?.email || "—"}</td>
                    <td className="p-4">{s.admissionClass || "—"}</td>
                    <td className="p-4">{s.mobile || "—"}</td>
                    <td className="p-4 space-x-2">
                      <button onClick={() => edit(s)} className="text-blue-600">Edit</button>
                      <button onClick={() => remove(s._id)} className="text-red-600">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!students.length && <p className="p-8 text-center text-slate-500">No students registered yet.</p>}
          </div>
        </section>

        {selected && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-6">
            <form onSubmit={save} className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl">
              <h2 className="text-xl font-bold mb-4">Edit Student</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(form).map(([key, value]) => key === "admissionClass" ? (
                  <label key={key} className="text-sm">
                    <span className="block mb-1">Admission Class</span>
                    <select className="w-full border rounded-lg p-3" value={value} onChange={e=>setForm({...form,[key]:e.target.value})}>
                      <option value="">Select</option>
                      {["LKG","UKG",...Array.from({length:12},(_,i)=>String(i+1))].map(c=><option key={c}>{c}</option>)}
                    </select>
                  </label>
                ) : (
                  <label key={key} className="text-sm">
                    <span className="block mb-1">{key.replace(/([A-Z])/g," $1")}</span>
                    <input className="w-full border rounded-lg p-3" value={value} onChange={e=>setForm({...form,[key]:e.target.value})}/>
                  </label>
                ))}
              </div>
              {error && <p className="text-red-600 mt-3">{error}</p>}
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={()=>setSelected(null)} className="border rounded-lg px-4 py-2">Cancel</button>
                <button className="bg-blue-600 text-white rounded-lg px-4 py-2">Save</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}

function Protected() {
  return localStorage.getItem("principal_token") ? <Dashboard /> : <Navigate to="/" replace />;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<AuthPage />} />
    <Route path="/dashboard" element={<Protected />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
