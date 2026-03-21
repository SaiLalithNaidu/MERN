import { createContext, useContext, useEffect, useState } from "react";

const DynamicHeightContext = createContext();

export const useDynamicHeight = () => {
  const context = useContext(DynamicHeightContext);
  if (!context) {
    throw new Error("useDynamicHeight must be used within a DynamicHeightProvider");
  }
  return context;
};

export const DynamicHeightProvider = ({ children }) => {
  const [dynamicHeight, setDynamicHeight] = useState(0);

  useEffect(() => {
    const updateHeight = () => {
      setDynamicHeight(window.innerHeight);
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);

    return () => {
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  return (
    <DynamicHeightContext.Provider value={{ dynamicHeight }}>
      {children}
    </DynamicHeightContext.Provider>
  );
};
