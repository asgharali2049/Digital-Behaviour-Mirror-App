import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const useSession = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const startSession = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post(`${API_URL}/session/start`);
      setSessionId(response.data.session_id);
      setIsActive(true);
      localStorage.setItem('currentSessionId', response.data.session_id);
      return response.data.session_id;
    } catch (err) {
      setError('Failed to start session');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const endSession = async (id?: string) => {
    try {
      setLoading(true);
      setError(null);
      const targetId = id || sessionId;
      if (!targetId) throw new Error('No session ID');
      
      const response = await axios.post(`${API_URL}/session/${targetId}/end`);
      setIsActive(false);
      localStorage.removeItem('currentSessionId');
      return response.data;
    } catch (err) {
      setError('Failed to end session');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const logTabActivity = async (url: string, category?: string, startTime?: string, endTime?: string) => {
    if (!sessionId) {
      setError('No active session');
      return;
    }

    try {
      const now = new Date();
      const start = startTime || now.toISOString();
      const end = endTime || new Date(now.getTime() + 60000).toISOString(); // Default 1 min

      const response = await axios.post(`${API_URL}/tab_activity`, {
        session_id: sessionId,
        url,
        category: category || 'Other',
        start_time: start,
        end_time: end,
      });
      return response.data;
    } catch (err) {
      setError('Failed to log activity');
      console.error(err);
    }
  };

  return {
    sessionId,
    isActive,
    error,
    loading,
    startSession,
    endSession,
    logTabActivity,
  };
};

export const useSummary = (sessionId: string | null) => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    if (!sessionId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/session/${sessionId}/summary`);
      setSummary(response.data);
      return response.data;
    } catch (err) {
      setError('Failed to fetch summary');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, [sessionId]);

  return { summary, loading, error, refetch: fetchSummary };
};

export const useSessions = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_URL}/sessions`);
      setSessions(response.data);
      return response.data;
    } catch (err) {
      setError('Failed to fetch sessions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return { sessions, loading, error, refetch: fetchSessions };
};
