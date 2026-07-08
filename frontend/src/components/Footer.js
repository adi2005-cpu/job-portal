import React from "react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>© {new Date().getFullYear()} JobNest. Built with React, Flask & MySQL.</p>
      </div>
    </footer>
  );
}
