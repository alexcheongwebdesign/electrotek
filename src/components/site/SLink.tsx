import { forwardRef, type AnchorHTMLAttributes } from "react";
import { Link } from "@tanstack/react-router";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** Internal links use the router (keeps Back/scroll behaviour); everything else is a plain anchor. */
export const SLink = forwardRef<HTMLAnchorElement, Props>(function SLink({ href, ...rest }, ref) {
  if (!href.startsWith("/")) return <a ref={ref} href={href} {...rest} />;
  const [beforeHash, hash] = href.split("#");
  const [path, query] = (beforeHash ?? "/").split("?");
  const search = query ? Object.fromEntries(new URLSearchParams(query)) : undefined;
  return <Link ref={ref} activeOptions={{ exact: true, includeHash: true }} to={(path || "/") as never} search={search as never} {...(hash ? { hash } : {})} {...(rest as object)} />;
});
