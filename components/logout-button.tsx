"use client";

import { signOutAction } from "@/app/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    try {
      await signOutAction();
    } catch (error) {
      console.error('Error signing out:', error);
      // Fallback: redirect manually if server action fails
      router.push("/auth/login");
    }
  };

  return <Button onClick={logout}>Logout</Button>;
}
