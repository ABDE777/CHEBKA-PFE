import { useState, useEffect, useRef, useCallback } from 'react';
import { getSocket } from '../services/socket';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export const useWebRTC = () => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [callType, setCallType] = useState(null); // 'audio' | 'video'
  const [incomingCallData, setIncomingCallData] = useState(null);
  const [error, setError] = useState(null);

  const peerConnection = useRef(null);
  const socket = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    socket.current = getSocket();
    if (!socket.current) return;

    // Listen for incoming calls
    socket.current.on('call:incoming', (data) => {
      setIsIncomingCall(true);
      setIncomingCallData(data);
      setCallType(data.callType);
    });

    // Call accepted by remote user
    socket.current.on('call:accepted', async (data) => {
      setIsCallActive(true);
      if (peerConnection.current && data.answer) {
        await peerConnection.current.setRemoteDescription(new RTCSessionDescription(data.answer));
      }
    });

    // Handle ICE candidates from remote
    socket.current.on('call:ice-candidate', async (data) => {
      if (peerConnection.current && data.candidate) {
        try {
          await peerConnection.current.addIceCandidate(new RTCIceCandidate(data.candidate));
        } catch (err) {
          console.error('Error adding ICE candidate:', err);
        }
      }
    });

    // Call ended by remote
    socket.current.on('call:ended', () => {
      endCall();
    });

    // Call rejected
    socket.current.on('call:rejected', () => {
      setError('Call was rejected');
      endCall();
    });

    return () => {
      if (socket.current) {
        socket.current.off('call:incoming');
        socket.current.off('call:accepted');
        socket.current.off('call:ice-candidate');
        socket.current.off('call:ended');
        socket.current.off('call:rejected');
      }
    };
  }, []);

  // Create peer connection
  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate && socket.current) {
        socket.current.emit('call:ice-candidate', {
          candidate: event.candidate,
          to: incomingCallData?.from || incomingCallData?.callerId,
        });
      }
    };

    pc.ontrack = (event) => {
      setRemoteStream(event.streams[0]);
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        endCall();
      }
    };

    return pc;
  }, [incomingCallData]);

  // Start a call
  const startCall = useCallback(async (chatroomId, type = 'audio') => {
    try {
      setCallType(type);
      setError(null);

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === 'video',
      });
      setLocalStream(stream);

      // Create peer connection
      peerConnection.current = createPeerConnection();

      // Add local stream tracks
      stream.getTracks().forEach((track) => {
        peerConnection.current.addTrack(track, stream);
      });

      // Create offer
      const offer = await peerConnection.current.createOffer();
      await peerConnection.current.setLocalDescription(offer);

      // Send call request
      socket.current.emit('call:start', {
        chatroomId,
        offer,
        callType: type,
      });

      setIsCallActive(true);
    } catch (err) {
      setError('Failed to start call: ' + err.message);
      console.error('Error starting call:', err);
    }
  }, [createPeerConnection]);

  // Accept incoming call
  const acceptCall = useCallback(async () => {
    try {
      if (!incomingCallData) return;

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: incomingCallData.callType === 'video',
      });
      setLocalStream(stream);

      // Create peer connection
      peerConnection.current = createPeerConnection();

      // Add local stream tracks
      stream.getTracks().forEach((track) => {
        peerConnection.current.addTrack(track, stream);
      });

      // Set remote description (offer)
      await peerConnection.current.setRemoteDescription(
        new RTCSessionDescription(incomingCallData.offer)
      );

      // Create answer
      const answer = await peerConnection.current.createAnswer();
      await peerConnection.current.setLocalDescription(answer);

      // Send acceptance
      socket.current.emit('call:accept', {
        to: incomingCallData.from,
        answer,
      });

      setIsIncomingCall(false);
      setIsCallActive(true);
    } catch (err) {
      setError('Failed to accept call: ' + err.message);
      console.error('Error accepting call:', err);
    }
  }, [incomingCallData, createPeerConnection]);

  // Reject incoming call
  const rejectCall = useCallback(() => {
    if (socket.current && incomingCallData) {
      socket.current.emit('call:reject', { to: incomingCallData.from });
    }
    setIsIncomingCall(false);
    setIncomingCallData(null);
    setCallType(null);
  }, [incomingCallData]);

  // End call
  const endCall = useCallback(() => {
    if (socket.current) {
      socket.current.emit('call:end', { to: incomingCallData?.from });
    }

    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }

    // Stop remote stream
    if (remoteStream) {
      remoteStream.getTracks().forEach((track) => track.stop());
      setRemoteStream(null);
    }

    // Close peer connection
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }

    setIsCallActive(false);
    setIsIncomingCall(false);
    setIncomingCallData(null);
    setCallType(null);
    setError(null);
  }, [localStream, remoteStream, incomingCallData]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
      }
    }
  }, [localStream]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
      }
    }
  }, [localStream]);

  return {
    localStream,
    remoteStream,
    isCallActive,
    isIncomingCall,
    callType,
    incomingCallData,
    error,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo,
  };
};

export default useWebRTC;
