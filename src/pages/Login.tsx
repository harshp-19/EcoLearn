import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { BookOpen, Leaf, Users, GraduationCap, Chrome } from 'lucide-react';
import heroBackground from '@/assets/hero-background.jpg';
import ecoLearnLogo from '@/assets/ecolearn-logo.jpg';
import { loginOrSignup, loginWithGoogle } from '@/lib/authStore';
import { toast } from '@/hooks/use-toast';

const Login = () => {
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password && name) {
      loginOrSignup({ name, email, role });
      toast({ title: `Welcome, ${name}! 🌿`, description: `Logged in as ${role}` });
      navigate(role === 'student' ? '/student' : '/teacher');
    }
  };

  const handleGoogleSignIn = () => {
    const user = loginWithGoogle(role);
    toast({ title: `Welcome, ${user.name}! 🌿`, description: `Signed in with Google as ${role}` });
    navigate(role === 'student' ? '/student' : '/teacher');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `linear-gradient(rgba(22, 163, 74, 0.1), rgba(15, 118, 110, 0.2)), url(${heroBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 animate-float">
          <Leaf className="w-8 h-8 text-green-400 opacity-60" />
        </div>
        <div className="absolute top-32 right-20 animate-float" style={{ animationDelay: '2s' }}>
          <BookOpen className="w-6 h-6 text-teal-400 opacity-60" />
        </div>
        <div className="absolute bottom-20 left-20 animate-float" style={{ animationDelay: '4s' }}>
          <Users className="w-7 h-7 text-blue-400 opacity-60" />
        </div>
      </div>

      <Card className="glass-card w-full max-w-md animate-slide-up">
        <CardHeader className="text-center pb-2">
          <div className="flex items-center justify-center mb-4">
            <img src={ecoLearnLogo} alt="EcoLearn" className="w-16 h-16 mr-3" />
            <div>
              <h1 className="text-3xl font-bold eco-gradient bg-clip-text text-transparent">
                EcoLearn
              </h1>
              <p className="text-sm text-muted-foreground">Gamified Environmental Learning</p>
            </div>
          </div>

          {/* Role Selection Toggle */}
          <div className="flex rounded-xl p-1 bg-muted/50 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg font-medium transition-all duration-300 ${
                role === 'student'
                  ? 'bg-primary text-primary-foreground shadow-lg transform scale-105'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <GraduationCap className="w-4 h-4 mr-2" />
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole('teacher')}
              className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg font-medium transition-all duration-300 ${
                role === 'teacher'
                  ? 'bg-secondary text-secondary-foreground shadow-lg transform scale-105'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Users className="w-4 h-4 mr-2" />
              Teacher
            </button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Google Sign In */}
          <Button
            type="button"
            variant="outline"
            className="w-full py-5 font-semibold text-base border-2 hover:bg-muted/50 transition-all duration-300"
            onClick={handleGoogleSignIn}
          >
            <Chrome className="w-5 h-5 mr-3" />
            Continue with Google
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-muted-foreground/20" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background/80 backdrop-blur-sm px-3 text-muted-foreground">
                or {isSignup ? 'sign up' : 'login'} with email
              </span>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white/50 backdrop-blur-sm border-white/20 focus:border-primary/50 transition-all duration-300"
              required
            />
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white/50 backdrop-blur-sm border-white/20 focus:border-primary/50 transition-all duration-300"
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-white/50 backdrop-blur-sm border-white/20 focus:border-primary/50 transition-all duration-300"
              required
            />

            <Button
              type="submit"
              className="w-full py-4 font-bold text-lg bg-primary hover:bg-primary/90 text-primary-foreground transition-colors duration-200"
            >
              {role === 'student'
                ? isSignup ? 'Sign Up as Student' : 'Start Learning as Student'
                : isSignup ? 'Sign Up as Teacher' : 'Login as Teacher'}
            </Button>
          </form>

          <div className="text-center text-sm text-muted-foreground">
            <button
              type="button"
              onClick={() => setIsSignup(!isSignup)}
              className="text-primary hover:underline font-medium"
            >
              {isSignup ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
