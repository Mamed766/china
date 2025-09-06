import React from "react";
import { Sidebar } from "./Sidebar";
import FloatingChatButtons from "@/app/_components/FloatingChatButtons";

const layout = ({ children }) => {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
};

export default layout;
