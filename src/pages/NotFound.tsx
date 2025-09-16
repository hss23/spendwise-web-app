
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-spendwise-offWhite p-6">
      <motion.div 
        className="bg-white rounded-2xl shadow-sm border border-spendwise-lightGray/50 p-8 w-full max-w-md text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <div className="w-20 h-20 bg-spendwise-lightGray rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10 text-spendwise-warning" />
          </div>
          
          <h1 className="text-3xl font-bold mb-2 text-spendwise-darkBlue">404</h1>
          <p className="text-lg text-spendwise-gray mb-8">Oops! Page not found</p>
          
          <motion.button
            onClick={() => navigate("/")}
            className="btn-primary flex items-center justify-center mx-auto"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Home className="w-5 h-5 mr-2" />
            Return to Home
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default NotFound;
