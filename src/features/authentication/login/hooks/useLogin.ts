import { offerPasswordSave } from "../../shared/utils/offerPasswordSave";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { setSessionUsername } from "../../../../shared/api/axios";
import { normalizePhone } from "../../../../shared/utils/phone";
import { authenticationService, LoginError } from "../services/login.service";
import type {
  AuthenticationResult,
  AuthenticationService,
  LoginCredentials,
} from "../services/login.types";

type LoginFields = LoginCredentials & { rememberMe: boolean };

type LoginState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; result: AuthenticationResult };

export function useLogin(
  service: AuthenticationService = authenticationService
) {
  const navigate = useNavigate();
  const form = useForm<LoginFields>({
    defaultValues: { mobile: "", password: "", rememberMe: false },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const [state, setState] = useState<LoginState>({ status: "idle" });
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    await form.handleSubmit(async (values) => {
      if (submitting.current) return;
      submitting.current = true;
      setState({ status: "loading" });
      try {
        const mobile = normalizePhone(values.mobile);
        const result = await service.login(
          { mobile, password: values.password },
          { rememberMe: values.rememberMe }
        );
        void offerPasswordSave(mobile, values.password);
        setSessionUsername(result.user.username);
        setState({ status: "success", result });
        // Leave credentials in the form until navigation unmounts it,
        // so the browser password manager can recognize a successful login.
        navigate("/my-habits", { replace: true });
      } catch (error: unknown) {
        setState({
          status: "error",
          message:
            error instanceof LoginError
              ? error.message
              : "ورود انجام نشد. لطفاً دوباره تلاش کن.",
        });
      } finally {
        submitting.current = false;
      }
    })(event);
  }

  function clearFeedback() {
    if (state.status !== "loading") setState({ status: "idle" });
  }

  return { form, state, submit, clearFeedback };
}
