import { checkComplexity } from "../shared/password_rules.js";
import { checkEmail } from "../shared/email_rules.js";
import { FieldError } from "./field_error.js";

const passwordfield = document.getElementById("password") as HTMLInputElement;
const passwordInvalidLabel = document.getElementById(
  "invalid-password",
) as HTMLElement;

const emailfield = document.getElementById("email") as HTMLInputElement;
const emailInvalidLabel = document.getElementById(
  "invalid-email",
) as HTMLElement;

let agreeTosCheckBox = document.getElementById("agree-tos") as HTMLInputElement;

const submitBtn = document.getElementById("form-submit");

const errors = new FieldError();

function updateSubmitBtn(): void {
  if (
    errors.isEmpty() &&
    emailfield.value.length > 0 &&
    passwordfield.value.length > 0 &&
    agreeTosCheckBox.checked
  ) {
    submitBtn?.classList.remove("btn-disabled");
  } else {
    submitBtn?.classList.add("btn-disabled");
  }
}

agreeTosCheckBox.addEventListener("change", () => {
  updateSubmitBtn();
});

emailfield.addEventListener("input", () => {
  const emailFailure = checkEmail(emailfield.value);
  if (emailFailure.length > 0) {
    const formattedErrors = emailFailure.join("<br>");
    errors.set("invalid-email", emailfield, emailInvalidLabel, formattedErrors);
  } else {
    errors.remove("invalid-email", emailfield, emailInvalidLabel);
  }
  updateSubmitBtn();
});

passwordfield.addEventListener("input", () => {
  const passwordFailure = checkComplexity(passwordfield.value);
  if (passwordFailure.length > 0) {
    const formattedErrors = passwordFailure.join("<br>");
    errors.set(
      "invalid-password",
      passwordfield,
      passwordInvalidLabel,
      formattedErrors,
    );
  } else {
    errors.remove("invalid-password", passwordfield, passwordInvalidLabel);
  }

  updateSubmitBtn();
});

agreeTosCheckBox.checked = false;
