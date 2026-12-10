"use client";

import { fetchOfficerAccountAPI } from "@/api/officer.api";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const SSOCallbackOfficer = () => {
  const { token } = useAuth();

  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const handleFetchOfficerAccount = async () => {
    setLoading(true);
    try {
      await fetchOfficerAccountAPI(token!)
        .then((res) => {
          console.log(res.data);

          if (res.data.data.verification === false) {
            router.replace("/account-verification");
          }

          // TODO: Assign user values to their states via custom hook
          // router.push("/feed");
        })
        .catch((error) => {
          toast.add({
            type: "error",
            description: error?.response?.data?.message + ".",
          });
        });
    } catch (error: any) {
      toast.add({
        type: "error",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchOfficerAccount();
  }, [token]);

  return (
    <div className="flex justify-center items-center w-full min-h-screen bg-neutral-950">
      {loading && (
        <Loader2 size={48} color="lightgray" className="animate-spin" />
      )}
    </div>
  );
};

export default SSOCallbackOfficer;
