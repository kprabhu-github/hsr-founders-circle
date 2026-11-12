"use client";

import { startTransition, useActionState, useState } from "react";
import { toFormData, withAnswer, type StepAnswers, type StepValue } from "@/lib/step-form";

interface ActionState {
  status: string;
  message?: string;
  errors?: Partial<Record<string, string>>;
}

/**
 * Wires a StepForm to a server action that reads FormData (`useActionState`).
 * The answers are kept here between screens and packed into FormData on submit.
 */
export function useActionStepForm<S extends ActionState>(
  action: (previous: Awaited<S>, formData: FormData) => Promise<S>,
  initial: Awaited<S>,
  extra: Record<string, string> = {},
) {
  const [state, formAction, pending] = useActionState(action, initial);
  const [answers, setAnswers] = useState<StepAnswers>({});

  const onAnswer = (key: string, value: StepValue | undefined) => setAnswers((a) => withAnswer(a, key, value));
  const submit = () => startTransition(() => formAction(toFormData(answers, extra)));

  return { state, pending, answers, onAnswer, submit };
}
