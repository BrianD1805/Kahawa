import Link from "next/link";
import { ArrowLeft } from "lucide-react";
export function InnerPage({kicker,title,description,children,className=""}:{kicker:string;title:string;description:string;children:React.ReactNode;className?:string}) {
  return <div className={`inner-page wrap ${className}`}><Link className="back-link" href="/"><ArrowLeft size={16}/> Home</Link><div className="inner-intro"><span className="eyebrow"><span className="eyebrow-line"/>{kicker}</span><h1>{title}<span className="accent">.</span></h1><p>{description}</p></div>{children}</div>;
}
