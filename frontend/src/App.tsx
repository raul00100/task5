import { useState } from "react";
import Register from "./components/register";
import Login from "./components/login";
import HomePage from "./components/homePage";
import { BrowserRouter, Routes, Route } from "react-router";

export default function App() {
  const [userToken, setUserToken] = useState("");

  return (
    <BrowserRouter>
      <div className="flex items-center justify-center h-screen w-screen">
        <Routes>
          <Route
            path="/register"
            element={<Register setUserToken={setUserToken} />}
          />
          <Route
            path="/login"
            element={<Login setUserToken={setUserToken} />}
          />
          <Route path="/" element={<HomePage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
