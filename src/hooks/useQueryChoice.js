import { useLocation, useNavigate } from "react-router-dom";

export function useQueryChoice(name, choices) {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const value = params.get(name);
  const selected = choices.includes(value) ? value : choices[0];

  function select(next) {
    if (next === selected) return;
    if (next === choices[0]) params.delete(name);
    else params.set(name, next);
    navigate({ pathname, search: params.toString(), hash }, { replace: true });
  }

  return [selected, select];
}
