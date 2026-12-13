import {
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  apiRequest,
} from "../api";


const Login = () => {

  const navigate =
    useNavigate();


  const [formData, setFormData] =
    useState({
      email: "",
      password: "",
    });


  const [message, setMessage] =
    useState("");


  const [loading, setLoading] =
    useState(false);


  const handleChange = (e) => {

    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

  };


  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage("");
    setLoading(true);


    try {

      const data =
        await apiRequest(
          "/api/auth/login",
          {
            method: "POST",

            body: JSON.stringify(
              formData
            ),
          }
        );


      localStorage.setItem(
        "token",
        data.token
      );


      localStorage.setItem(
        "user",
        JSON.stringify(
          data.user
        )
      );


      navigate(
        "/dashboard"
      );


    } catch (error) {

      setMessage(
        error.message
      );


    } finally {

      setLoading(false);

    }

  };


  return (

    <div
      className="
        min-h-screen
        bg-slate-50
        flex
        items-center
        justify-center
        px-4
        py-10
      "
    >

      <div
        className="
          w-full
          max-w-md
          bg-white
          border
          border-slate-200
          rounded-2xl
          shadow-xl
          shadow-slate-200/50
          p-8
          sm:p-10
        "
      >

        <div
          className="
            text-3xl
            font-bold
            text-indigo-600
          "
        >
          EduCore
        </div>


        <p
          className="
            mt-1
            mb-8x
            text-sm
            text-slate-500
          "
        >
          Learn. Grow. Achieve.
        </p>


        <h1
          className="
            text-3xl
            font-bold
            text-slate-900
          "
        >
          Welcome back
        </h1>


        <p
          className="
            mt-2
            mb-7
            text-slate-500
          "
        >
          Login to continue your
          learning journey.
        </p>


        {message && (

          <div
            className="
              mb-5
              rounded-lg
              border
              border-red-200
              bg-red-50
              px-4
              py-3
              text-sm
              text-red-600
            "
          >
            {message}
          </div>

        )}


        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label
              className="
                mb-2
                block
                text-sm
                font-semibold
                text-slate-700
              "
            >
              Email Address
            </label>


            <input
              type="email"
              name="email"
              value={
                formData.email
              }
              onChange={
                handleChange
              }
              placeholder="you@example.com"
              required
              className="
                w-full
                rounded-lg
                border
                border-slate-300
                px-4
                py-3
                outline-none
                transition
                focus:border-indigo-500
                focus:ring-4
                focus:ring-indigo-100
              "
            />

          </div>


          <div>

            <label
              className="
                mb-2
                block
                text-sm
                font-semibold
                text-slate-700
              "
            >
              Password
            </label>


            <input
              type="password"
              name="password"
              value={
                formData.password
              }
              onChange={
                handleChange
              }
              placeholder="Enter your password"
              required
              className="
                w-full
                rounded-lg
                border
                border-slate-300
                px-4
                py-3
                outline-none
                transition
                focus:border-indigo-500
                focus:ring-4
                focus:ring-indigo-100
              "
            />

          </div>


          <button
            type="submit"
            disabled={loading}
            className="
              w-full
              rounded-lg
              bg-indigo-600
              py-3
              font-semibold
              text-white
              transition
              hover:bg-indigo-700
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >

            {
              loading
                ? "Logging in..."
                : "Login"
            }

          </button>

        </form>


        <p
          className="
            mt-7
            text-center
            text-sm
            text-slate-500
          "
        >

          Don't have an account?{" "}

          <Link
            to="/register"
            className="
              font-semibold
              text-indigo-600
              hover:text-indigo-700
            "
          >
            Create account
          </Link>

        </p>

      </div>

    </div>
  );
};

export default Login;