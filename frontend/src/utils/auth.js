// Authentication utility functions

export const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

export const getUser = () => {
  if (typeof window !== "undefined") {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }
  return null;
};

export const setAuthData = (token, user) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
  }
};

export const clearAuthData = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
};

export const isAuthenticated = () => {
  const token = getToken();
  if (!token) return false;

  try {
    // Simple JWT expiry check (optional)
    const payload = JSON.parse(atob(token.split(".")[1]));
    const currentTime = Date.now() / 1000;

    if (payload.exp && payload.exp < currentTime) {
      clearAuthData();
      return false;
    }

    return true;
  } catch (error) {
    clearAuthData();
    return false;
  }
};

// API call with authentication
export const apiCall = async (url, options = {}) => {
  const token = getToken();

  const defaultOptions = {
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (token) {
    defaultOptions.headers["Authorization"] = `Bearer ${token}`;
  }

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  const response = await fetch(`http://localhost:5000${url}`, finalOptions);

  // Handle unauthorized responses
  if (response.status === 401) {
    clearAuthData();
    if (typeof window !== "undefined") {
      window.location.href = "/sign-in";
    }
    throw new Error("Unauthorized");
  }

  return response;
};

export const logout = () => {
  clearAuthData();
  if (typeof window !== "undefined") {
    window.location.href = "/sign-in";
  }
};
