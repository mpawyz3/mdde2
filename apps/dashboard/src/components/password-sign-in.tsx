"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@midday/ui/cn";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@midday/ui/form";
import { Input } from "@midday/ui/input";
import { SubmitButton } from "@midday/ui/submit-button";
import { useSearchParams } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod/v3";
import { signInWithPasswordAction } from "@/actions/sign-in-with-password-action";

const formSchema = z.object({
  email: z
    .string()
    .email()
    .refine((email) => !email.includes("+"), {
      message: "Email addresses with '+' are not allowed",
    }),
  password: z.string().min(1, "Password is required"),
});

type Props = {
  className?: string;
};

export function PasswordSignIn({ className }: Props) {
  const signInWithPassword = useAction(signInWithPasswordAction);
  const [isLoading, setLoading] = useState(false);
  const searchParams = useSearchParams();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit({
    email,
    password,
  }: z.infer<typeof formSchema>) {
    setLoading(true);

    const returnTo = searchParams.get("return_to") || "/";
    const redirectPath = returnTo === "/" ? "/dashboard" : (returnTo.startsWith("/") ? returnTo : `/${returnTo}`);
    const redirectUrl = new URL(redirectPath, window.location.origin).toString();

    signInWithPassword.execute({
      email,
      password,
      redirectTo: redirectUrl,
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
        <div className={cn("flex flex-col space-y-4", className)}>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Enter email address"
                    {...field}
                    autoCapitalize="false"
                    autoCorrect="false"
                    spellCheck="false"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Enter password"
                    type="password"
                    {...field}
                    autoCapitalize="false"
                    autoCorrect="false"
                    spellCheck="false"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <SubmitButton
            type="submit"
            className="bg-primary px-6 py-4 text-secondary font-medium flex space-x-2 h-[40px] w-full"
            isSubmitting={isLoading || signInWithPassword.isExecuting}
          >
            Sign In
          </SubmitButton>
        </div>
      </form>
    </Form>
  );
}
