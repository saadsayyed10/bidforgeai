"use client";

import { healthCheckAPI } from "@/api/health.api";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const HealthCheck = () => {
  const [status, setStatus] = useState<number>(500);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const getHealthCheckStatus = async () => {
      setLoading(true);
      try {
        const res = await healthCheckAPI();
        setStatus(res.status);
      } catch (error: any) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    getHealthCheckStatus();
  }, []);

  return (
    <div className="flex justify-center items-center w-full bg-neutral-950 min-h-screen">
      <div className="flex justify-center items-center bg-neutral-800 px-6 py-3 border border-neutral-400 gap-x-4">
        {loading ? (
          <Loader2 className="animate-spin" color="lightgray" size={18} />
        ) : (
          <span
            className={`w-2 h-2 ${status === 200 ? "bg-green-600" : "bg-red-600"} rounded-full animate-pulse`}
          />
        )}
        <h6 className="uppercase text-sm text-neutral-200 font-medium">
          Backend server is {status === 200 ? "online" : "offline"}
        </h6>
      </div>
    </div>
  );
};

export default HealthCheck;
