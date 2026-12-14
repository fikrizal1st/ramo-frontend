import { useState } from "react";
import { Input, Checkbox, Button, Typography } from "@material-tailwind/react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch, getApiErrorMessage } from "@/utils/api";

export function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ username, email, password }),
      });
      if (!response.ok) {
        throw new Error(await getApiErrorMessage(response));
      }
      navigate("/auth/sign-in", {
        replace: true,
        state: { message: "Akun berhasil dibuat. Silakan masuk." },
      });
    } catch (requestError) {
      setError(
        requestError.message || "Tidak dapat membuat akun. Silakan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="flex min-h-screen items-center bg-[#F7F8FA] p-4 sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        <div className="hidden flex-col items-center justify-center bg-[#FDCE2D] p-12 text-center md:flex">
          <div className="mb-10 rounded-3xl bg-white p-10 shadow-lg">
            <img src="/img/logo-ramo.png" alt="Ramo" className="w-72 max-w-full" />
          </div>
          <Typography variant="h3" className="max-w-md font-bold text-[#1F2A44]">
            Media Engagement
          </Typography>
        </div>

        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 md:px-10 lg:px-16">
          {/* <Link to="/" className="mb-10 flex justify-center md:justify-start">
            <img src="/img/logo-ramo.png" alt="Ramo" className="h-12 w-auto" />
          </Link> */}

          <div className="text-center md:text-left">
            <Typography variant="h2" className="mb-3 font-bold text-[#1F2A44]">
              Join Us Today
            </Typography>
            <Typography className="text-base font-normal text-blue-gray-500">
              Masukkan data Anda untuk membuat akun.
            </Typography>
          </div>

          <form className="mx-auto mt-8 w-full max-w-md md:mx-0" onSubmit={handleSubmit}>
            {error && (
              <p className="mb-4 text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <div className="mb-1 flex flex-col gap-6">
              <Typography variant="small" className="-mb-3 font-semibold text-[#1F2A44]">
                Username
              </Typography>
              <Input
                size="lg"
                placeholder="dashboard-user"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                minLength={3}
                maxLength={50}
                required
                className="!border-t-blue-gray-200 focus:!border-t-[#FF7A00]"
                labelProps={{ className: "before:content-none after:content-none" }}
              />
              <Typography variant="small" className="-mb-3 font-semibold text-[#1F2A44]">
                Email
              </Typography>
              <Input
                size="lg"
                type="email"
                placeholder="name@mail.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="!border-t-blue-gray-200 focus:!border-t-[#FF7A00]"
                labelProps={{ className: "before:content-none after:content-none" }}
              />
              <Typography variant="small" className="-mb-3 font-semibold text-[#1F2A44]">
                Password
              </Typography>
              <Input
                type="password"
                size="lg"
                placeholder="********"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                maxLength={128}
                required
                className="!border-t-blue-gray-200 focus:!border-t-[#FF7A00]"
                labelProps={{ className: "before:content-none after:content-none" }}
              />
            </div>

            <Checkbox
              label={
                <Typography variant="small" className="font-medium text-blue-gray-600">
                  Saya menyetujui Syarat dan Ketentuan
                </Typography>
              }
              containerProps={{ className: "-ml-2.5 mt-4" }}
            />

            <Button
              className="mt-6 font-bold normal-case"
              fullWidth
              type="submit"
              disabled={submitting}
              style={{ backgroundColor: "#FDCE2D", color: "#1F2A44" }}
            >
              {submitting ? "Memproses..." : "Register Now"}
            </Button>

            <Typography className="mt-6 text-center font-medium text-blue-gray-500">
              Sudah punya akun?
              <Link to="/auth/sign-in" className="ml-1 font-bold text-[#FF7A00]">
                Sign in
              </Link>
            </Typography>
          </form>
        </div>
      </div>
    </section>
  );
}

export default SignUp;
