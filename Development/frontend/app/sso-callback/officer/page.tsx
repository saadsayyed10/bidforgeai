"use client";

import { fetchOfficerAccountAPI } from "@/api/officer.api";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/hooks/useAuth";
import { useUser } from "@/hooks/useUser";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const SSOCallbackOfficer = () => {
  const { token } = useAuth();
  const {
    setId,
    setName,
    setEmail,
    setUsername,
    setContact,
    setRegion,
    setBranch,
    setProfilePictureUrl,
    setVerification,
    setCreatedAt,
    setType,
  } = useUser();

  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const handleFetchOfficerAccount = async () => {
    setLoading(true);
    try {
      await fetchOfficerAccountAPI(token!)
        .then((res) => {
          const data = res.data.data;
          console.log(data);

          if (data.verification === false) {
            setType(data.type);
            router.push("/account-verification");
          } else {
            setId(data.id);
            setName(data.name);
            setEmail(data.email);
            setUsername(data.username);
            setContact(data.contact);
            setRegion(data.region);
            setBranch(data.branch);
            setProfilePictureUrl(data.profilePictureUrl);
            setType(data.type);
            setVerification(data.verification);
            setCreatedAt(data.createdAt);

            router.push("/feed");
          }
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
