"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Camera, ShieldCheck, Loader2, Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AgencyType } from "@/types/contractor.type";
import { registerOfficerAccountAPI } from "@/api/officer.api";
import { toast } from "@/components/ui/toast";
import { registerContractorAccountAPI } from "@/api/contractor.api";
import { uploadImageToSupabase } from "@/util/uploadImageToSupabase";

const SignUp = () => {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [contact, setContact] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [region, setRegion] = useState<string>(""); // Officer only
  const [branch, setBranch] = useState<string>(""); // Officer only
  const [agency, setAgency] = useState<AgencyType>({
    // Contractor only
    name: "",
    yoe: "",
    location: "",
  });
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  // show/hide toggles for the two password fields
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  // Photo the user picked — kept as a File and only uploaded at sign-up time,
  // so switching roles can still re-folder it (officer/ vs contractor/).
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeRole, setActiveRole] = useState<"officer" | "contractor">(
    "officer",
  );
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" as const },
    },
  };

  const formVariants = {
    hidden: { opacity: 0, x: 20, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      x: 0,
      filter: "blur(0px)",
      transition: { duration: 0.4, ease: "easeOut" as const },
    },
    exit: {
      opacity: 0,
      x: -20,
      filter: "blur(4px)",
      transition: { duration: 0.3, ease: "easeIn" as const },
    },
  };

  const buttonVariants = {
    active: {
      backgroundColor: "#e5e5e5",
      color: "#000",
      boxShadow: "0 0 0 1px #a3a3a3, 0 4px 12px rgba(229, 229, 229, 0.3)",
      scale: 1,
    },
    inactive: {
      backgroundColor: "#000",
      color: "#e5e5e5",
      boxShadow: "0 0 0 1px #525252",
      scale: 1,
    },
    hover: {
      boxShadow: "0 0 0 1px #a3a3a3, 0 8px 24px rgba(229, 229, 229, 0.4)",
    },
    tap: { scale: 0.98 },
  };

  const RoleButton = ({
    label,
    role,
    icon,
    description,
  }: {
    label: string;
    role: "officer" | "contractor";
    icon: React.ReactNode;
    description: string;
  }) => {
    const isActive = activeRole === role;

    return (
      <motion.button
        variants={buttonVariants}
        initial="inactive"
        animate={isActive ? "active" : "inactive"}
        whileHover="hover"
        whileTap="tap"
        onClick={() => setActiveRole(role)}
        className="relative flex flex-col items-center gap-2 lg:flex-row lg:items-center lg:gap-4 lg:py-3 lg:px-6 text-left w-full min-h-18 transition-all duration-300 cursor-pointer"
        style={{
          border: "1px solid #525252",
        }}
      >
        <span className="shrink-0 text-neutral-400">{icon}</span>
        <div className="flex flex-col lg:gap-0.5">
          <span
            className={`font-medium tracking-wide ${
              isActive ? "text-black" : "text-neutral-200"
            } lg:text-sm`}
          >
            {label}
          </span>
          <span
            className={`uppercase text-[10px] lg:text-xs tracking-wider ${
              isActive ? "text-neutral-600" : "text-neutral-500"
            }`}
          >
            {description}
          </span>
        </div>
        {isActive && (
          <motion.div
            layoutId="activeIndicator"
            className="absolute inset-0 bg-neutral-200/20 pointer-events-none"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
      </motion.button>
    );
  };

  // Remember the picked photo for later + show a little preview. The input
  // value is cleared straight away so picking the same file again still fires.
  const handleProfileImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (profileImagePreview) URL.revokeObjectURL(profileImagePreview);
    setProfileImage(file);
    setProfileImagePreview(URL.createObjectURL(file));
  };

  const clearProfileImage = () => {
    if (profileImagePreview) URL.revokeObjectURL(profileImagePreview);
    setProfileImage(null);
    setProfileImagePreview("");
  };

  // Uploads the picked photo (if any) to officer/ or contractor/ depending on
  // the active role and hands back its public URL. No photo = empty string,
  // sign-up just carries on without one.
  const uploadProfileImageIfSelected = async (): Promise<string> => {
    if (!profileImage) return "";

    const folder = activeRole === "officer" ? "officer" : "contractor";
    const uploaded = await uploadImageToSupabase(profileImage, folder);
    return uploaded.url;
  };

  const handleOfficerSignUp = async () => {
    if (!name || !email || !contact || !username || !region || !branch) {
      toast.add({
        type: "error",
        description: "Please enter all the required details.",
      });

      return;
    }

    if (!email.includes("@")) {
      toast.add({
        type: "error",
        description: "Please enter a valid email.",
      });

      return;
    }

    if (contact.length != 10) {
      toast.add({
        type: "error",
        description:
          "Please enter a valid 10-digit Indian mobile phone number.",
      });

      return;
    }

    if (!Number(contact)) {
      toast.add({
        type: "error",
        description:
          "Alphabets or Special signs are not accepted in Indian mobile phone number.",
      });

      return;
    }

    if (
      username.includes("@") ||
      username.includes("~") ||
      username.includes("/") ||
      username.includes("|") ||
      username.includes("-") ||
      username.includes("+") ||
      username.includes("*") ||
      username.includes("<") ||
      username.includes(">") ||
      username.includes(":") ||
      username.includes(";") ||
      username.includes("(") ||
      username.includes(")") ||
      username.includes("{") ||
      username.includes("}") ||
      username.includes("[") ||
      username.includes("]") ||
      username.includes("%") ||
      username.includes("&") ||
      username.includes("#") ||
      username.includes("^") ||
      username.includes("$")
    ) {
      toast.add({
        type: "error",
        description: `Only "." sign is allowed to be used to set the username.`,
      });

      return;
    }

    if (!password || password.length <= 7) {
      toast.add({
        type: "error",
        description:
          "Please enter a strong password over or more than 8 characters.",
      });

      return;
    }

    setLoading(true);
    try {
      // photo goes up first — if this throws we bail out below and no
      // account gets created
      const profilePictureUrl = await uploadProfileImageIfSelected();

      const data = {
        name,
        email,
        contact: Number(contact),
        username,
        region,
        branch,
        password,
        profilePictureUrl,
      };

      await registerOfficerAccountAPI(data)
        .then((res) => {
          console.log(res.status);
          console.log(res.data.message);

          setName("");
          setEmail("");
          setContact("");
          setUsername("");
          setRegion("");
          setUsername("");
          setBranch("");
          setPassword("");
          setConfirmPassword("");
          clearProfileImage();

          toast.add({
            type: "success",
            description: res.data.message + ".",
          });

          router.replace("/authentication/sign-in");
        })
        .catch((error) => {
          console.log(error?.response?.status);
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });
        });
    } catch (error: any) {
      console.log(error.message);
      toast.add({
        type: "error",
        description: error.message + ".",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleContractorSignUp = async () => {
    if (!name || !email || !contact || !username || !agency) {
      toast.add({
        type: "error",
        description: "Please enter all the required details.",
      });

      return;
    }

    if (!email.includes("@")) {
      toast.add({
        type: "error",
        description: "Please enter a valid email.",
      });

      return;
    }

    if (contact.length != 10) {
      toast.add({
        type: "error",
        description:
          "Please enter a valid 10-digit Indian mobile phone number.",
      });

      return;
    }

    if (!Number(contact)) {
      toast.add({
        type: "error",
        description:
          "Alphabets or Special signs are not accepted in Indian mobile phone number.",
      });

      return;
    }

    if (
      username.includes("@") ||
      username.includes("~") ||
      username.includes("/") ||
      username.includes("|") ||
      username.includes("-") ||
      username.includes("+") ||
      username.includes("*") ||
      username.includes("<") ||
      username.includes(">") ||
      username.includes(":") ||
      username.includes(";") ||
      username.includes("(") ||
      username.includes(")") ||
      username.includes("{") ||
      username.includes("}") ||
      username.includes("[") ||
      username.includes("]") ||
      username.includes("%") ||
      username.includes("&") ||
      username.includes("#") ||
      username.includes("^") ||
      username.includes("$")
    ) {
      toast.add({
        type: "error",
        description: `Only "." sign is allowed to be used to set the username.`,
      });

      return;
    }

    if (!password || password.length <= 7) {
      toast.add({
        type: "error",
        description:
          "Please enter a strong password over or more than 8 characters.",
      });

      return;
    }

    setLoading(true);
    try {
      // photo goes up first — if this throws we bail out below and no
      // account gets created
      const profilePictureUrl = await uploadProfileImageIfSelected();

      const data = {
        name,
        email,
        contact: Number(contact),
        username,
        agency,
        password,
        profilePictureUrl,
      };

      await registerContractorAccountAPI(data)
        .then((res) => {
          console.log(res.status);
          console.log(res.data.message);

          setName("");
          setEmail("");
          setContact("");
          setUsername("");
          setRegion("");
          setUsername("");
          setAgency({ name: "", yoe: "", location: "" });
          setConfirmPassword("");
          clearProfileImage();

          toast.add({
            type: "success",
            description: res.data.message + ".",
          });

          router.replace("/authentication/sign-in");
        })
        .catch((error) => {
          console.log(error?.response?.status);
          toast.add({
            type: "error",
            description: error?.response?.data?.error + ".",
          });
        });
    } catch (error: any) {
      console.log(error.message);
      toast.add({
        type: "error",
        description: error.message + ".",
      });
    } finally {
      setLoading(false);
    }
  };

  // Enter anywhere in the form (from a text input) acts like clicking
  // "Create Account" for the active role. The INPUT check keeps Enter on
  // selects/buttons behaving normally instead of submitting.
  const handleEnterSubmit = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    if ((e.target as HTMLElement).tagName !== "INPUT") return;

    e.preventDefault();
    if (loading) return;

    if (activeRole === "officer") {
      void handleOfficerSignUp();
    } else {
      void handleContractorSignUp();
    }
  };

  return (
    <div className="flex justify-center items-center w-full min-h-screen bg-neutral-950 text-neutral-200 flex-col lg:gap-y-10 lg:px-24 lg:py-12 px-4 py-8">
      {/* Header with Role Selection */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-4xl"
      >
        <motion.h4
          variants={itemVariants}
          className="lg:text-4xl font-medium w-full mb-8 text-center lg:text-left"
        >
          Role-based Registration
        </motion.h4>

        {/* Role Toggle Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col lg:flex-row gap-3 w-full"
          role="radiogroup"
          aria-label="Select registration role"
        >
          <RoleButton
            label="Procurement Officer"
            role="officer"
            icon={<ShieldCheck className="w-5 h-5" />}
            description="Federal & Municipal Acquisition Personnel"
          />
          <RoleButton
            label="Contractor"
            role="contractor"
            icon={
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            }
            description="Verified Agency & Independent Contractors"
          />
        </motion.div>

        {/* Security Notice - Only for Officer */}
        <AnimatePresence mode="wait">
          {activeRole === "officer" && (
            <motion.div
              key="officer-notice"
              variants={itemVariants}
              className="flex justify-start items-center w-full bg-neutral-800 gap-x-4 border border-neutral-400 lg:py-4 lg:px-6 mt-6"
            >
              <span className="shrink-0 p-2 bg-neutral-950 border border-neutral-400">
                <ShieldCheck color="lightgray" size={20} />
              </span>
              <div className="flex justify-start items-start w-full flex-col lg:gap-y-2 lg:text-sm">
                <p className="font-medium uppercase tracking-wide text-neutral-200">
                  Public official clearance required
                </p>
                <p className="text-neutral-400">
                  Registration is restricted to verified federal states, and
                  municipal acquisition personnel. Your official domain will be
                  cross-checked against the Sovereign Identity Registry.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Container */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRole}
            variants={formVariants}
            initial="hidden"
            animate="visible"
            onKeyDown={handleEnterSubmit}
            className="w-full bg-neutral-800 border border-neutral-400 mt-6 overflow-hidden"
          >
            {/* Profile Picture Section */}
            <div className="flex justify-start items-center w-full gap-x-4 lg:pb-6 lg:px-6 border-b border-neutral-400 px-4 py-4">
              {/* hidden input — the camera button below just clicks this for us */}
              <input
                type="file"
                accept="image/*"
                hidden
                ref={fileInputRef}
                onChange={handleProfileImageChange}
              />
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                className={`shrink-0 ${profileImagePreview ? "p-0" : "p-4"} bg-neutral-950 border border-neutral-400 cursor-pointer transition-colors hover:border-neutral-300`}
                aria-label="Upload identity photo"
              >
                {profileImagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local blob preview, nothing to optimize
                  <img
                    src={profileImagePreview}
                    alt="Profile photo preview"
                    className="h-14 w-14 object-cover"
                  />
                ) : (
                  <Camera color="lightgray" size={26} />
                )}
              </motion.button>
              <div className="flex justify-start items-start w-full flex-col lg:gap-y-1 lg:text-sm">
                <p className="font-medium tracking-wide text-neutral-200">
                  {profileImagePreview
                    ? "Identity Photo Selected"
                    : "+Add Identity Photo"}
                </p>
                <p className="text-neutral-400 uppercase lg:text-xs">
                  Biometric Badge Format (Image files only)
                </p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="lg:px-6 lg:pt-8 px-4 py-4">
              {/* Row 1: Name & Email */}
              <div className="flex flex-col lg:flex-row gap-y-6 lg:gap-y-0 lg:gap-x-6 mb-6">
                <div className="flex flex-col gap-y-2 w-full lg:pr-0">
                  <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                    Full Legal Name
                  </Label>
                  <Input
                    className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0"
                    placeholder="Saad Sayyed"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-y-2 w-full">
                  <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                    Official Email
                  </Label>
                  <Input
                    className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0"
                    placeholder={
                      activeRole === "officer"
                        ? "saad.sayyed@grove.gov"
                        : "saad.sayyed@grove.agency"
                    }
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Row 2: Phone & Username */}
              <div className="flex flex-col lg:flex-row gap-y-6 lg:gap-y-0 lg:gap-x-6 mb-6 border-t border-b border-neutral-400 py-6">
                <div className="flex flex-col gap-y-2 w-full lg:pr-0">
                  <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                    Contact Phone
                  </Label>
                  <Input
                    className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0"
                    placeholder="+91 7887630243"
                    maxLength={10}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-y-2 w-full">
                  <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                    Unique Username
                  </Label>
                  <Input
                    className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0"
                    placeholder="saad.sayyed"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onClick={() => {
                      setUsername(email.split("@")[0]);
                    }}
                  />
                </div>
              </div>

              {/* Dynamic Row 3: Branch Location (Officer) or Agency Details (Contractor) */}
              <AnimatePresence mode="wait">
                {activeRole === "officer" && (
                  <motion.div
                    key="officer-location"
                    variants={itemVariants}
                    className="flex flex-col lg:flex-row gap-y-6 lg:gap-y-0 lg:gap-x-6 mb-6 border-b border-neutral-400 py-6"
                  >
                    <div className="flex flex-col gap-y-2 w-full lg:pr-0">
                      <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                        Region
                      </Label>
                      <Select
                        value={region}
                        onValueChange={(value) => setRegion(value ?? "")}
                      >
                        <SelectTrigger className="w-full rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0">
                          <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-neutral-400 bg-neutral-950 text-neutral-200">
                          <SelectItem
                            value="Pune"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Pune
                          </SelectItem>
                          <SelectItem
                            value="Mumbai"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Mumbai
                          </SelectItem>
                          <SelectItem
                            value="Shillong"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Shillong
                          </SelectItem>
                          <SelectItem
                            value="Pelling"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Pelling
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-y-2 w-full">
                      <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                        Government Branch
                      </Label>
                      <Select
                        value={branch}
                        onValueChange={(value) => setBranch(value ?? "")}
                      >
                        <SelectTrigger className="w-full rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0">
                          <SelectValue placeholder="Select branch" />
                        </SelectTrigger>
                        <SelectContent className="rounded-none border-neutral-400 bg-neutral-950 text-neutral-200">
                          <SelectItem
                            value="Department of Defense"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Department of Defense
                          </SelectItem>
                          <SelectItem
                            value="Department of Health & Human Services"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Department of Health &amp; Human Services
                          </SelectItem>
                          <SelectItem
                            value="Department of Transportation"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Department of Transportation
                          </SelectItem>
                          <SelectItem
                            value="Department of Education"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Department of Education
                          </SelectItem>
                          <SelectItem
                            value="Department of Energy"
                            className="rounded-none focus:bg-neutral-200 focus:text-neutral-200"
                          >
                            Department of Energy
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                )}

                {activeRole === "contractor" && (
                  <motion.div
                    key="contractor-agency"
                    variants={itemVariants}
                    className="flex flex-col lg:flex-row gap-y-6 lg:gap-y-0 lg:gap-x-6 mb-6 border-b border-neutral-400 py-6"
                  >
                    <div className="flex flex-col gap-y-2 w-full lg:pr-0">
                      <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                        Agency Name
                      </Label>
                      <Input
                        className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0"
                        placeholder="Grove Construction Group"
                        value={agency.name}
                        onChange={(e) =>
                          setAgency((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-y-2 w-full lg:pr-0">
                      <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                        Agency Location
                      </Label>
                      <Input
                        className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0"
                        placeholder="Kondhwa, Pune"
                        value={agency.location}
                        onChange={(e) =>
                          setAgency((prev) => ({
                            ...prev,
                            location: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-y-2 w-full">
                      <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                        Years of Experience
                      </Label>
                      <Input
                        type="number"
                        className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0"
                        placeholder="10"
                        min="0"
                        max="50"
                        value={agency.yoe}
                        onChange={(e) =>
                          setAgency((prev) => ({
                            ...prev,
                            yoe: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Row 4: Password & Confirm */}
              <div className="flex flex-col lg:flex-row gap-y-6 lg:gap-y-0 lg:gap-x-6 mb-6 border-b border-neutral-400 py-6">
                <div className="flex flex-col gap-y-2 w-full lg:pr-0">
                  <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                    Access Passphrase
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0 pr-10"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer transition-colors"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-y-2 w-full">
                  <Label className="text-neutral-400 uppercase lg:text-xs tracking-wide">
                    Confirm Access Passphrase
                  </Label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      className="rounded-none bg-neutral-950 border-neutral-400 focus:border-neutral-200 focus:ring-0 pr-10"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((prev) => !prev)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Section */}
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-y-4 lg:gap-y-0 lg:px-0 pt-6">
                <p className="text-neutral-400 lg:max-w-160 uppercase font-medium lg:text-sm text-center lg:text-left leading-relaxed">
                  By proceeding, you attest to compliance with federal
                  acquisition regulation (FAR) &amp; Sovereign Protocols.
                </p>
                <motion.button
                  whileHover={{
                    scale: 1.02,
                    boxShadow:
                      "0 0 0 1px #a3a3a3, 0 8px 24px rgba(229, 229, 229, 0.4)",
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={
                    activeRole == "officer"
                      ? handleOfficerSignUp
                      : handleContractorSignUp
                  }
                  disabled={loading}
                  className="shrink-0 lg:py-3 lg:px-8 bg-neutral-200 text-black cursor-pointer font-medium tracking-wide uppercase lg:text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Account
                    </span>
                  ) : activeRole === "officer" ? (
                    "Create Officer Account"
                  ) : (
                    "Create Contractor Account"
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Sign In Link */}
        <motion.div
          variants={itemVariants}
          className="flex justify-center items-center w-full lg:gap-x-1 text-neutral-400 lg:text-sm mt-8"
        >
          <span>Already hold a verified credential?</span>
          <span
            onClick={() => router.replace("/authentication/sign-in")}
            className="border-b border-neutral-200 text-neutral-200 font-medium cursor-pointer transition-colors hover:text-neutral-100"
          >
            Log In
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default SignUp;
