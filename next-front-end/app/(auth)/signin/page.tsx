import { ConnectWalletContainer } from "@/components/ConnectWallet";

export const metadata = {
  title: "Sign In - Crypto Exchange",
  description: "Connect your wallet to access the platform",
};

export default function SignIn() {
  return (
    <section>
      <ConnectWalletContainer />
    </section>
  );
}
