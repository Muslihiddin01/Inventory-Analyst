import { Link } from "wouter";
import { Activity, ShieldCheck, Zap, BarChart3, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Activity className="w-6 h-6" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">MediStock</span>
          </div>
          <div className="flex items-center gap-4">
             <Button variant="outline" className="hidden sm:flex" asChild>
                <a href="/api/login">Log in</a>
             </Button>
             <Button asChild className="shadow-lg shadow-primary/20">
                <a href="/api/login">Get Started <ArrowRight className="ml-2 w-4 h-4" /></a>
             </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              AI-Powered Inventory Intelligence
            </div>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold leading-[1.1] tracking-tight">
              Smarter <span className="text-primary">Medical</span> <br/>
              Inventory Mgmt.
            </h1>
            
            <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
              Prevent stockouts and reduce waste with predictive analytics. 
              Our AI analyzes your usage patterns to recommend the perfect purchasing schedule.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button size="lg" className="h-14 px-8 text-base shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all" asChild>
                <a href="/api/login">Start Free Trial</a>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-base bg-background/50 backdrop-blur-sm" asChild>
                <a href="#features">Learn More</a>
              </Button>
            </div>

            <div className="pt-8 flex items-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span>HIPAA Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" />
                <span>Real-time Sync</span>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative lg:h-[600px] w-full flex items-center justify-center animate-in fade-in zoom-in-95 duration-1000 delay-200">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-accent/20 to-transparent rounded-full blur-3xl opacity-50" />
            <div className="relative w-full max-w-md aspect-square bg-card rounded-3xl border border-border shadow-2xl p-6 flex flex-col gap-4 rotate-3 hover:rotate-0 transition-transform duration-500">
               {/* Mock UI Elements */}
               <div className="flex items-center justify-between border-b border-border pb-4">
                  <div className="space-y-1">
                    <div className="h-2 w-24 bg-muted-foreground/20 rounded-full" />
                    <div className="h-4 w-32 bg-primary/20 rounded-full" />
                  </div>
                  <div className="h-10 w-10 bg-primary/10 rounded-full" />
               </div>
               <div className="space-y-3 flex-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-muted/50 border border-transparent hover:border-border transition-colors">
                       <div className="h-10 w-10 rounded-lg bg-white shadow-sm" />
                       <div className="space-y-2 flex-1">
                          <div className="h-2 w-full bg-muted-foreground/10 rounded-full" />
                          <div className="h-2 w-2/3 bg-muted-foreground/10 rounded-full" />
                       </div>
                    </div>
                  ))}
               </div>
               <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                  <div className="flex items-center gap-2 text-primary font-medium text-sm">
                    <BarChart3 className="w-4 h-4" />
                    AI Recommendation: Restock Soon
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-muted/30 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-display font-bold mb-4">Everything you need to manage supplies</h2>
            <p className="text-lg text-muted-foreground">From expiration tracking to predictive purchasing, we've got your inventory covered.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Smart Tracking", desc: "Track batches, lot numbers, and expiration dates with precision.", icon: Activity },
              { title: "Predictive Analysis", desc: "AI algorithms forecast your needs based on historical usage.", icon: BarChart3 },
              { title: "Secure & Reliable", desc: "Enterprise-grade security for your sensitive medical inventory data.", icon: ShieldCheck },
            ].map((feature, i) => (
              <div key={i} className="bg-card p-8 rounded-2xl border border-border shadow-sm hover:shadow-lg transition-all hover:-translate-y-1">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-display font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
