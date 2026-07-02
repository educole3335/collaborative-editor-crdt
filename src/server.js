const http = require('http')
const WebSocket = require('ws')
const Y = require('yjs')

const server = http.createServer()
const wss = new WebSocket.Server({ server })
const doc = new Y.Doc()

wss.on('connection', function connection(ws) {
  // sync Yjs state on connect
  const awareness = new awarenessProtocol.Awareness(doc)
  ws.send(JSON.stringify({ type: 'sync', state: doc.getText('content').toString() }))

  ws.on('message', function incoming(message) {
    const data = JSON.parse(message)
    if (data.type === 'update') {
      doc.getText('content').insert(0, data.text)
      // broadcast to others
      wss.clients.forEach(function each(client) {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({ type: 'update', text: data.text }))
        }
      })
    }
  })
})

server.listen(3000, () => console.log('WebSocket relay listening on :3000'))
