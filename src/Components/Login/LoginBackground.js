import React, { useEffect, useState } from "react";
import backgroundImage from "../../Assets/login-image.jpg";

const LoginBackground = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="login-background">
      <img
        src={backgroundImage}
        alt="Background"
        className={`background-image ${isLoaded ? "loaded" : ""}`}
        onLoad={() => setIsLoaded(true)}
      />
      <div className="background-overlay">
        {/* Animated gradient orbs for enhanced visual appeal */}
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>
    </div>
  );
};

export default LoginBackground;
