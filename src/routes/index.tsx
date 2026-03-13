import { getAuth } from "home-assistant-js-websocket";

export default function Index() {
  const doAuthStuff = async () => {
    try {
      await getAuth({
        // oxlint-disable-next-line typescript/no-unsafe-assignment
        hassUrl: import.meta.env.VITE_HASS_URL!,
      });
      history.replaceState(null, "", "/");
    } catch (error) {
      console.error("Failed to authenticate with Home Assistant", error);
    }
  };
  void doAuthStuff();

  return (
    <div className="flex h-screen items-center justify-center">
      <h1 className="text-4xl font-bold">Welcome to Home Dash!</h1>
    </div>
  );
}
