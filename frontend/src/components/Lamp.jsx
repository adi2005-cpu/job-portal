import React from "react";
import { motion } from "framer-motion";

export default function Lamp({ light, setLight }) {
  return (
    <div className="lamp-wrap">
      {light && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          className="lamp-beam"
        />
      )}

      <div className="lamp-shade" />
      <div className="lamp-rod" />
      <div className="lamp-base" />

      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 60 }}
        dragElastic={0.15}
        onDragEnd={() => setLight(!light)}
        className="lamp-pull"
      >
        <div className="lamp-rope" />
        <div className="lamp-bulb-handle" />
      </motion.div>

      <p className="lamp-hint">Pull the string to sign in</p>
    </div>
  );
}
