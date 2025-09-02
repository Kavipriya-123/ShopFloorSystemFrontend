import React, { useEffect, useState } from "react";
import backgroundImage from "../../Assets/login-image.png";

const LoginBackground = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <style>
        {`
          .login-background {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            overflow: hidden;
            z-index: 0; /* ensure background sits behind content */
          }

          .background-image {
            position: absolute;
            width: 100%;
            height: 100%;
            object-fit: cover;
            opacity: 0;
            transform: scale(1.1);
            transition: opacity 1s ease-in-out;
            animation: backgroundZoom 20s infinite alternate ease-in-out;
            z-index: -1; /* keep image behind orbs */
          }

          .background-image.loaded {
            opacity: 1;
          }

          @keyframes backgroundZoom {
            0% {
              transform: scale(1.1) translate(0, 0);
            }
            50% {
              transform: scale(1.2) translate(-10px, -10px);
            }
            100% {
              transform: scale(1.1) translate(0, 0);
            }
          }

          /* Orbs Layer */
          .background {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
          }

          .gradient-orb {
            position: absolute;
            border-radius: 50%;
            filter: blur(150px);
            opacity: 0.6;
            animation: float 12s infinite ease-in-out alternate;
          }

          .orb-1 {
            width: 400px;
            height: 400px;
            top: 20%;
            left: 15%;
            background: radial-gradient(circle, rgba(255,0,150,0.6), transparent);
          }

          .orb-2 {
            width: 500px;
            height: 500px;
            bottom: 15%;
            right: 10%;
            background: radial-gradient(circle, rgba(0,200,255,0.6), transparent);
            animation-delay: 2s;
          }

          .orb-3 {
            width: 350px;
            height: 350px;
            bottom: 30%;
            left: 30%;
            background: radial-gradient(circle, rgba(0,255,100,0.6), transparent);
            animation-delay: 4s;
          }

          @keyframes float {
            from {
              transform: translateY(0px) translateX(0px);
            }
            to {
              transform: translateY(-50px) translateX(30px);
            }
          }
        `}
      </style>

      <div className="login-background">
        <img
          src={backgroundImage}
          alt="Background"
          className={`background-image ${isLoaded ? "loaded" : ""}`}
          onLoad={() => setIsLoaded(true)}
        />
        <div className="background">
          <div className="gradient-orb orb-1"></div>
          <div className="gradient-orb orb-2"></div>
          <div className="gradient-orb orb-3"></div>
        </div>
      </div>
    </>
  );
};

export default LoginBackground;
