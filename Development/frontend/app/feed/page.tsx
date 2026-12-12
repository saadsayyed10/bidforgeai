"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUser } from "@/hooks/useUser";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const Feed = () => {
  const { token, logout } = useAuth();
  const { id, name, reset } = useUser();

  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const handleLogout = () => {
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
    }, 1500);

    logout();
    reset();

    router.push("/authentication/sign-in");
  };

  useEffect(() => {
    if (!token) {
      router.replace("/authentication/sign-in");
    }
  }, [token]);

  return (
    <div className="flex flex-col gap-y-2">
      <Link href={"/settings"}>Settings</Link>
      <Button onClick={handleLogout} className={"w-20"}>
        {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Logout"}
      </Button>
    </div>
  );
};

export default Feed;
