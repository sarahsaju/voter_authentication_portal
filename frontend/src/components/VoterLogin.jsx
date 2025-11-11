import React, {useState, useRef} from 'react'
import axios from 'axios'

export default function VoterLogin(){
  const [voterId, setVoterId] = useState('')
  const [status, setStatus] = useState(null)
  const [step, setStep] = useState(1) // 1=verify,2=ballot,3=review,4=done
  const [selected, setSelected] = useState(null)
  const videoRef = useRef(null)

  async function startCamera(){
    setStatus('Starting camera...')
    try{
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      if(videoRef.current){ videoRef.current.srcObject = stream }
      setStatus('Camera ready')
    }catch(e){ setStatus('Camera error: '+e.message) }
  }

  async function captureAndVerify(){
    if(!voterId){ setStatus('Enter ID first'); return }
    setStatus('Capturing...')
    const video = videoRef.current
    if(!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(async (blob)=>{
      const form = new FormData()
      form.append('id_visible', voterId)
      form.append('image', blob, 'capture.jpg')
      setStatus('Verifying...')
      try{
        const resp = await axios.post('/api/verify-face', form, { headers: { 'Content-Type': 'multipart/form-data' } })
        if(resp.data && resp.data.success){ setStatus('Verified — proceed to vote'); setStep(2) }
        else { setStatus('Verification failed: ' + (resp.data && resp.data.sim ? ('SIM='+resp.data.sim) : 'Not verified')) }
      }catch(e){ setStatus('Error: '+e.message) }
    }, 'image/jpeg')
  }

  async function submitVote(){
    if(!selected) { setStatus('Select an option'); return }
    const confirmed = window.confirm('Are you sure you want to cast your vote?')
    if(!confirmed) return
    setStatus('Submitting vote...')
    try{
      const resp = await axios.post('/api/cast-vote', { id_visible: voterId, selected_candidate: selected })
      if(resp.data && resp.data.success){ setStep(4); setStatus('Vote submitted successfully') }
      else setStatus('Vote failed')
    }catch(e){ setStatus('Vote error: '+e.message) }
  }

  // Ballot options
  const options = [
    { id: 'A', name: 'Party A', desc: 'Experienced leadership' },
    { id: 'B', name: 'Party B', desc: 'Community focus' },
    { id: 'C', name: 'Party C', desc: 'Innovation & growth' },
    { id: 'D', name: 'Party D', desc: 'Sustainability' },
    { id: 'E', name: 'Party E', desc: 'Transparency' },
  ]

  return (
    <div>
      {step === 1 && (
        <div>
          <label className="block text-sm font-medium text-gray-700">Voter ID</label>
          <input className="mt-1 block w-full border rounded px-3 py-2" value={voterId} onChange={e=>setVoterId(e.target.value)} placeholder="Enter your ID" />
          <div className="mt-4">
            <video ref={videoRef} autoPlay className="w-full rounded bg-black" style={{height:240}} />
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={startCamera} className="px-4 py-2 bg-blue-600 text-white rounded">Start Camera</button>
            <button onClick={captureAndVerify} className="px-4 py-2 bg-green-600 text-white rounded">Capture & Verify</button>
          </div>
          <p className="mt-3 text-sm text-gray-600">{status}</p>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Please select your choice</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {options.map(opt => (
              <div key={opt.id} className={`border rounded p-4 ${selected===opt.id? 'ring-2 ring-blue-600':''}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-md font-semibold">{opt.name}</h4>
                    <p className="text-sm text-gray-600">{opt.desc}</p>
                  </div>
                  <div>
                    <input type="radio" name="choice" checked={selected===opt.id} onChange={()=>setSelected(opt.id)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between">
            <button onClick={()=>setStep(1)} className="px-4 py-2 bg-gray-200 rounded">Back</button>
            <button onClick={()=>setStep(3)} className="px-4 py-2 bg-blue-600 text-white rounded">Review & Confirm</button>
          </div>
          <p className="mt-3 text-sm text-gray-600">{status}</p>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 className="text-lg font-semibold">Review your vote</h3>
          <p className="mt-2">Selected: <strong>{selected}</strong></p>
          <div className="mt-4 flex justify-between">
            <button onClick={()=>setStep(2)} className="px-4 py-2 bg-gray-200 rounded">Back</button>
            <button onClick={submitVote} className="px-4 py-2 bg-green-600 text-white rounded">Confirm & Submit</button>
          </div>
          <p className="mt-3 text-sm text-gray-600">{status}</p>
        </div>
      )}

      {step === 4 && (
        <div>
          <h3 className="text-lg font-semibold text-green-600">Voting successful</h3>
          <p className="mt-2">Thank you. Your vote has been recorded.</p>
        </div>
      )}
    </div>
  )
}
