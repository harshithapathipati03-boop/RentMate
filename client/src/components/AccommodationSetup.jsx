
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Users,
  MapPin,
  KeyRound,
  ArrowRight,
  HousePlus,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';

function AccommodationSetup() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('create');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/accommodations/create', {
        name: name.trim(),
        address: address.trim(),
      });

      navigate('/dashboard', { replace: true });
      window.location.reload();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to create accommodation.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/accommodations/join', {
        inviteCode: inviteCode.trim(),
      });

      navigate('/dashboard', { replace: true });
      window.location.reload();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to join accommodation.'
      );
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
  };

  return (
    <div className="setup-page">
      <div className="setup-decoration setup-decoration-one" />
      <div className="setup-decoration setup-decoration-two" />

      <div className="setup-container">
        <div className="setup-brand">
          <div className="setup-brand-icon">
            <Home size={25} />
          </div>
          <span>RentMate</span>
        </div>

        <div className="setup-layout">
          <div className="setup-intro">
            <div className="setup-tag">
              <CheckCircle2 size={15} />
              Your account is ready
            </div>

            <h1>
              Your home,
              <br />
              your <span>community.</span>
            </h1>

            <p>
              Bring your household together. Manage shared
              expenses, track payments, and stay organized
              with everyone under one roof.
            </p>

            <div className="setup-benefits">
              <div className="setup-benefit">
                <div className="setup-benefit-icon">
                  <Users size={19} />
                </div>
                <div>
                  <strong>Stay connected</strong>
                  <span>Bring all your roommates together.</span>
                </div>
              </div>

              <div className="setup-benefit">
                <div className="setup-benefit-icon">
                  <Home size={19} />
                </div>
                <div>
                  <strong>Manage your home</strong>
                  <span>Keep household details organized.</span>
                </div>
              </div>

              <div className="setup-benefit">
                <div className="setup-benefit-icon">
                  <CheckCircle2 size={19} />
                </div>
                <div>
                  <strong>Track shared expenses</strong>
                  <span>Make expense management easier.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="setup-card">
            <div className="setup-card-heading">
              <span className="setup-card-eyebrow">
                GET STARTED
              </span>

              <h2>Set up your home</h2>

              <p>
                Create a new shared home or join one
                using an invitation code.
              </p>
            </div>

            <div className="setup-tabs">
              <button
                type="button"
                className={activeTab === 'create' ? 'active' : ''}
                onClick={() => switchTab('create')}
                disabled={loading}
              >
                <HousePlus size={17} />
                Create Home
              </button>

              <button
                type="button"
                className={activeTab === 'join' ? 'active' : ''}
                onClick={() => switchTab('join')}
                disabled={loading}
              >
                <Users size={17} />
                Join Home
              </button>
            </div>

            {error && (
              <div className="setup-error">
                {error}
              </div>
            )}

            {activeTab === 'create' ? (
              <form onSubmit={handleCreate} className="setup-form">
                <div className="setup-form-heading">
                  <h3>Create your shared home</h3>
                  <p>Start a space for you and your roommates.</p>
                </div>

                <div className="setup-field">
                  <label htmlFor="homeName">
                    Accommodation Name
                  </label>

                  <div className="setup-input-wrapper">
                    <Home size={18} />
                    <input
                      id="homeName"
                      type="text"
                      placeholder="Example: Harshitha Shared Home"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      maxLength={100}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="setup-field">
                  <label htmlFor="homeAddress">Home Address</label>

                  <div className="setup-input-wrapper">
                    <MapPin size={18} />
                    <input
                      id="homeAddress"
                      type="text"
                      placeholder="City, area or full address"
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      required
                      maxLength={200}
                      disabled={loading}
                    />
                  </div>
                </div>

                <button
                  className="setup-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    'Creating your home...'
                  ) : (
                    <>
                      Create Accommodation
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleJoin} className="setup-form">
                <div className="setup-form-heading">
                  <h3>Join an existing home</h3>
                  <p>
                    Ask your roommate for the home's invitation code.
                  </p>
                </div>

                <div className="setup-field">
                  <label htmlFor="inviteCode">
                    Invitation Code
                  </label>

                  <div className="setup-input-wrapper">
                    <KeyRound size={18} />
                    <input
                      id="inviteCode"
                      type="text"
                      placeholder="Enter your invitation code"
                      value={inviteCode}
                      onChange={(event) =>
                        setInviteCode(event.target.value.toUpperCase())
                      }
                      required
                      disabled={loading}
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div className="setup-invite-note">
                  <KeyRound size={17} />
                  <span>
                    Make sure you enter the correct invitation code
                    shared by your home owner.
                  </span>
                </div>

                <button
                  className="setup-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    'Joining your home...'
                  ) : (
                    <>
                      Join Accommodation
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="setup-footer">
              <span>RENTMATE</span>
              <span>Shared living, made simpler.</span>
            </div>
          </div>
        </div>

        <div className="setup-bottom">
          © 2026 RentMate. Making shared living easier.
        </div>
      </div>
    </div>
  );
}

export default AccommodationSetup;
