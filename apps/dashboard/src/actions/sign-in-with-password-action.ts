"use server";

import { createClient } from "@midday/supabase/server";
import { addSeconds, addYears } from "date-fns";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Cookies } from "@/utils/constants";
import { getUrl } from "@/utils/environment";
import { isBlockedNewUser } from "@/utils/new-user-gate";
import { actionClient } from "./safe-action";

export const signInWithPasswordAction = actionClient
  .schema(
    z.object({
      email: z.string().email(),
      password: z.string().min(1, "Password is required"),
      redirectTo: z.string().url(),
    }),
  )
  .action(async ({ parsedInput: { email, password, redirectTo } }) => {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.session) {
      throw new Error("Failed to establish session after sign-in");
    }

    // TODO: Remove this temporary bypass once testing is complete
    // if (isBlockedNewUser(data.user.created_at)) {
    //   await supabase.auth.signOut();
    //   const baseUrl = getUrl();
    //   redirect(`${baseUrl}/login?waitlist=1`);
    // }

    const cookieStore = await cookies();

    cookieStore.set(Cookies.PreferredSignInProvider, "password", {
      expires: addYears(new Date(), 1),
    });

    cookieStore.set(Cookies.ForcePrimary, "true", {
      expires: addSeconds(new Date(), 30),
      httpOnly: false,
      sameSite: "lax",
    });

    redirect(redirectTo);
  });
