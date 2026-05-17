import api from "./api";

export const fetchSizzlingHotResults = async () => {
  const response = await api.get("sizzling-hot/results");
  // The UI consumes a single API shape so the component tree stays simple.
  return response.data;
};
