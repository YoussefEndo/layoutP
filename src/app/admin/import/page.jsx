"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ImportLayoutModal from "@/components/ImportLayoutModal";

export default function ImportPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  if (!user) return null;

  return (
    <ImportLayoutModal
      isOpen={true}
      onClose={() => router.push("/admin")}
    />
  );
}
