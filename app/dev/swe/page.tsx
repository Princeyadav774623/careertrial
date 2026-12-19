import DevHost from "../../../src/contracts/devHost";
import sweModule from "../../../src/sims/swe";
export default function Page() {
  return <DevHost module={sweModule} />;
}
