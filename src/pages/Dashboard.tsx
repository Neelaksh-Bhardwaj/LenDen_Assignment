import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import * as localBackend from '@/lib/localBackend';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Shield, 
  LogOut, 
  Eye, 
  EyeOff, 
  Lock,
  Save,
  RefreshCw
} from '@/lib/icons';

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  address: string | null;
  encrypted_aadhaar: string | null;
}

export default function Dashboard() {
  const { user, session, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [decryptedAadhaar, setDecryptedAadhaar] = useState<string | null>(null);
  const [decrypting, setDecrypting] = useState(false);
  
  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [savingAadhaar, setSavingAadhaar] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const userId = user?.id || (session as any)?.user?.id || 'local_user';
      const data = await localBackend.fetchProfile(userId);
      if (data) {
        setProfile(data);
        setFullName(data.full_name || '');
        setPhone(data.phone || '');
        setDateOfBirth(data.date_of_birth || '');
        setAddress(data.address || '');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to load profile data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const userId = user?.id || (session as any)?.user?.id || 'local_user';
      await localBackend.updateProfile(userId, {
        full_name: fullName,
        phone: phone || null,
        date_of_birth: dateOfBirth || null,
        address: address || null,
      });
      toast({ title: 'Profile updated', description: 'Your profile has been saved successfully.' });
      fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAadhaar = async () => {
    if (!session || !aadhaarInput) return;
    
    const cleanAadhaar = aadhaarInput.replace(/\s/g, '');
    if (!/^\d{12}$/.test(cleanAadhaar)) {
      toast({
        title: 'Invalid Aadhaar',
        description: 'Please enter a valid 12-digit Aadhaar number.',
        variant: 'destructive',
      });
      return;
    }

    setSavingAadhaar(true);
    try {
      const userId = user?.id || (session as any)?.user?.id || 'local_user';
      await localBackend.encryptAndSaveAadhaar(userId, cleanAadhaar);
      toast({
        title: 'Aadhaar secured',
        description: 'Your Aadhaar number has been encrypted and saved (local).',
      });
      setAadhaarInput('');
      fetchProfile();
    } catch (error) {
      console.error('Error saving Aadhaar (local):', error);
      toast({
        title: 'Error',
        description: (error as any)?.message || 'Failed to encrypt and save Aadhaar number',
        variant: 'destructive',
      });
    } finally {
      setSavingAadhaar(false);
    }
  };

  const handleDecryptAadhaar = async () => {
    if (!session) return;
    
    setDecrypting(true);
    try {
      const userId = user?.id || (session as any)?.user?.id || 'local_user';
      const { aadhaarNumber } = await localBackend.decryptAadhaarForUser(userId);
      if (aadhaarNumber) {
        setDecryptedAadhaar(aadhaarNumber);
        setShowAadhaar(true);
        setTimeout(() => {
          setShowAadhaar(false);
          setDecryptedAadhaar(null);
        }, 30000);
      } else {
        toast({ title: 'No Aadhaar stored', description: "You haven't saved your Aadhaar number yet." });
      }
    } catch (error) {
      console.error('Error decrypting Aadhaar (local):', error);
      toast({ title: 'Error', description: (error as any)?.message || 'Failed to decrypt Aadhaar number', variant: 'destructive' });
    } finally {
      setDecrypting(false);
    }
  };

  const handleHideAadhaar = () => {
    setShowAadhaar(false);
    setDecryptedAadhaar(null);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const formatAadhaarInput = (value: string) => {
    const numbers = value.replace(/\D/g, '').slice(0, 12);
    return numbers.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto p-6">
          <div className="animate-pulse">
            <div className="h-16 bg-gray-200 rounded mb-6"></div>
            <div className="h-64 bg-gray-200 rounded mb-6"></div>
            <div className="h-48 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simple Header */}
      <header className="border-b bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">SecureID</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900">{profile?.full_name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleSignOut}
              className="border-gray-300 hover:bg-red-50 hover:text-red-600 hover:border-red-300"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Welcome Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome, {profile?.full_name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-gray-600">
            Manage your secure identity profile below. Your sensitive data is protected with AES-256 encryption.
          </p>
        </div>

        {/* Profile Form */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-gray-700 font-medium">Full Name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
                <Input
                  id="email"
                  value={user?.email || ''}
                  disabled
                  className="h-11 bg-gray-50 text-gray-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-gray-700 font-medium">Phone Number</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dob" className="text-gray-700 font-medium">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-gray-700 font-medium">Address</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your full address"
                className="h-11"
              />
            </div>

            <Button 
              onClick={handleUpdateProfile}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Saving...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  Save Changes
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Aadhaar Section */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Aadhaar / ID Number</h2>
            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
              AES-256 Encrypted
            </span>
          </div>
          
          {/* View Stored Aadhaar */}
          {profile?.encrypted_aadhaar && (
            <div className="p-4 bg-gray-50 rounded-lg mb-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-900">Stored Aadhaar Number</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={showAadhaar ? handleHideAadhaar : handleDecryptAadhaar}
                  disabled={decrypting}
                  className="border-gray-300"
                >
                  {decrypting ? (
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  ) : showAadhaar ? (
                    <EyeOff className="w-4 h-4 mr-2" />
                  ) : (
                    <Eye className="w-4 h-4 mr-2" />
                  )}
                  {showAadhaar ? 'Hide' : 'View'}
                </Button>
              </div>
              
              <div className="font-mono text-xl tracking-widest text-gray-900">
                {showAadhaar && decryptedAadhaar ? (
                  <span className="text-green-600">{decryptedAadhaar}</span>
                ) : (
                  <span className="text-gray-500">•••• •••• ••••</span>
                )}
              </div>
            </div>
          )}

          {/* Add/Update Aadhaar */}
          <div className="space-y-3">
            <Label htmlFor="aadhaar" className="text-gray-700 font-medium">
              {profile?.encrypted_aadhaar ? 'Update Aadhaar Number' : 'Add Aadhaar Number'}
            </Label>
            <div className="flex gap-3">
              <Input
                id="aadhaar"
                value={aadhaarInput}
                onChange={(e) => setAadhaarInput(formatAadhaarInput(e.target.value))}
                placeholder="1234 5678 9012"
                className="h-11 font-mono text-lg tracking-wider"
                maxLength={14}
              />
              <Button
                onClick={handleSaveAadhaar}
                disabled={savingAadhaar || !aadhaarInput}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6"
              >
                {savingAadhaar ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-sm text-gray-500">
              Enter your 12-digit Aadhaar number. It will be encrypted with AES-256 before storage.
            </p>
          </div>
        </div>

        {/* Security Info */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Your Data is Secure</h3>
              <p className="text-gray-600 text-sm">
                All sensitive data is encrypted at rest using AES-256-GCM encryption. 
                Authentication is handled via secure JWT tokens. Your Aadhaar number is never stored in plain text.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
