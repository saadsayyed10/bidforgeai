"use client";

import { toast } from "@/components/ui/toast";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const SSOCallbackOfficer = () => {
  const { token } = useAuth();

  const [loading, setLoading] = useState<boolean>(false);

  const handleFetchOfficerAccount = async () => {
    setLoading(true);
    try {
    } catch (error: any) {
      toast.add({
        type: "error",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {}, [token]);

  return (
    <div className="flex justify-center items-center w-full min-h-screen bg-neutral-950">
      <Loader2 size={48} color="lightgray" className="animate-spin" />
    </div>
  );
};

export default SSOCallbackOfficer;
