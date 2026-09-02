import React from "react";
import { useSelector } from "react-redux";

function Navbar({ onLogout, onLoginClick }) {
  const auth = useSelector((state) => state.auth);

  return (
    <nav>
      {auth.user ? (
        <button onClick={onLogout}>Logout</button>
      ) : (
        <button onClick={onLoginClick}>Login</button>
      )}
    </nav>
  );
}

export default Navbar;
