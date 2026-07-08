import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import Lamp from "../components/Lamp";
import LampLoginForm from "../components/LampLoginForm";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [light, setLight] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(form.email, form.password);
    if (res.success) navigate("/");
    else setError(res.error);
  };

  return (
    <div className={`lamp-page ${light ? "lamp-page-lit" : ""}`}>
      <div className="lamp-scene">
        <Lamp light={light} setLight={setLight} />

        <AnimatePresence>
          {light && (
            <motion.div
              initial={{ opacity: 0, x: 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 80 }}
              transition={{ duration: 0.5 }}
            >
              <LampLoginForm
                form={form}
                setForm={setForm}
                onSubmit={submit}
                error={error}
                loading={loading}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
