const HealthCheck = () => {
  return (
    <div className="flex justify-center items-center w-full bg-neutral-950 min-h-screen">
      <div className="flex justify-center items-center bg-neutral-800 lg:px-6 lg:py-3 border border-neutral-400 lg:gap-x-4">
        <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse" />
        <h6 className="uppercase text-sm text-neutral-200 font-medium">
          Backend server is online.
        </h6>
      </div>
    </div>
  );
};

export default HealthCheck;
