import { useState, useEffect, useRef, useContext } from 'react';
import { getMyTickets } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const EventPass = () => {

    const { user } = useContext(AuthContext);

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTicket, setSelectedTicket] = useState(null);

    const passRef = useRef(null);

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {

        try {

            const res = await getMyTickets();

            const activeTickets = res.data.filter(
                ticket => ticket.status === 'active'
            );

            setTickets(activeTickets);

            if (activeTickets.length > 0) {
                setSelectedTicket(activeTickets[0]);
            }

        } catch (error) {

            console.log(error);

            toast.error('Failed to load tickets');

        } finally {

            setLoading(false);
        }
    };

    const generateQRCode = (ticket) => {

        const data = `EVENTSPHERE-TICKET-${ticket._id}-${user._id}`;

        return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(data)}`;
    };

    const handlePrint = () => {

        const printContent = passRef.current.innerHTML;

        const w = window.open('', '_blank');

        w.document.write(`
            <html>
                <head>
                    <title>Event Pass</title>

                    <style>
                        body{
                            font-family: Arial;
                            padding:20px;
                            background:#f1f5f9;
                        }
                    </style>

                </head>

                <body>
                    ${printContent}
                </body>
            </html>
        `);

        w.document.close();

        w.print();
    };

    if (loading) {

        return (
            <div
                style={{
                    padding: '60px',
                    textAlign: 'center',
                }}
            >
                ⏳ Loading Pass...
            </div>
        );
    }

    return (

        <div>

            {/* HEADER */}

            <div
                style={{
                    marginBottom: '24px',
                }}
            >

                <h2
                    style={{
                        fontSize: '24px',
                        fontWeight: '900',
                        color: '#0f172a',
                        marginBottom: '6px',
                    }}
                >
                    🎫 Digital Event Pass
                </h2>

                <p
                    style={{
                        color: '#64748b',
                        margin: 0,
                    }}
                >
                    Select your booked ticket to view your digital pass
                </p>

            </div>

            {
                tickets.length === 0 ? (

                    <div
                        style={{
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '24px',
                            padding: '70px 30px',
                            textAlign: 'center',
                        }}
                    >

                        <div
                            style={{
                                fontSize: '52px',
                                marginBottom: '16px',
                            }}
                        >
                            🎟️
                        </div>

                        <h3
                            style={{
                                color: '#0f172a',
                                marginBottom: '8px',
                            }}
                        >
                            No Active Tickets
                        </h3>

                        <p
                            style={{
                                color: '#64748b',
                                margin: 0,
                            }}
                        >
                            Book an expo ticket to get your event pass.
                        </p>

                    </div>

                ) : (

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '320px 1fr',
                            gap: '24px',
                        }}
                    >

                        {/* LEFT SIDE */}

                        <div>

                            <p
                                style={{
                                    fontSize: '13px',
                                    fontWeight: '700',
                                    color: '#64748b',
                                    marginBottom: '10px',
                                    textTransform: 'uppercase',
                                }}
                            >
                                Select Ticket
                            </p>

                            <select
                                value={selectedTicket?._id || ''}
                                onChange={(e) => {

                                    const ticket = tickets.find(
                                        t => t._id === e.target.value
                                    );

                                    setSelectedTicket(ticket);
                                }}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    borderRadius: '14px',
                                    border: '1px solid #cbd5e1',
                                    background: 'white',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    outline: 'none',
                                }}
                            >

                                {
                                    tickets.map(ticket => (

                                        <option
                                            key={ticket._id}
                                            value={ticket._id}
                                        >
                                            {ticket.expo?.title} — {ticket.ticketType.toUpperCase()}
                                        </option>
                                    ))
                                }

                            </select>

                        </div>

                        {/* PASS */}

                        {
                            selectedTicket && (

                                <div>

                                    <div ref={passRef}>

                                        <div
                                            style={{
                                                background:
                                                    'linear-gradient(135deg,#0f172a,#1e1b4b)',
                                                borderRadius: '28px',
                                                overflow: 'hidden',
                                                color: 'white',
                                                boxShadow:
                                                    '0 20px 60px rgba(0,0,0,0.25)',
                                            }}
                                        >

                                            {/* TOP */}

                                            <div
                                                style={{
                                                    padding: '28px',
                                                    borderBottom:
                                                        '1px solid rgba(255,255,255,0.1)',
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '12px',
                                                        marginBottom: '20px',
                                                    }}
                                                >

                                                    <div
                                                        style={{
                                                            width: '42px',
                                                            height: '42px',
                                                            borderRadius: '12px',
                                                            background:
                                                                'linear-gradient(135deg,#6366f1,#8b5cf6)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent:
                                                                'center',
                                                            fontWeight: '900',
                                                        }}
                                                    >
                                                        ES
                                                    </div>

                                                    <h2
                                                        style={{
                                                            margin: 0,
                                                            fontSize: '20px',
                                                            fontWeight: '800',
                                                        }}
                                                    >
                                                        EventSphere
                                                    </h2>

                                                </div>

                                                <span
                                                    style={{
                                                        background:
                                                            'rgba(16,185,129,0.2)',
                                                        border:
                                                            '1px solid rgba(16,185,129,0.4)',
                                                        color: '#6ee7b7',
                                                        padding: '5px 12px',
                                                        borderRadius: '999px',
                                                        fontSize: '12px',
                                                        fontWeight: '700',
                                                    }}
                                                >
                                                    ACTIVE PASS
                                                </span>

                                                <h1
                                                    style={{
                                                        marginTop: '18px',
                                                        marginBottom: '6px',
                                                        fontSize: '28px',
                                                    }}
                                                >
                                                    {selectedTicket.expo?.title}
                                                </h1>

                                                <p
                                                    style={{
                                                        color:
                                                            'rgba(255,255,255,0.7)',
                                                        margin: 0,
                                                    }}
                                                >
                                                    {selectedTicket.expo?.location}
                                                </p>

                                            </div>

                                            {/* BODY */}

                                            <div
                                                style={{
                                                    padding: '28px',
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        display: 'grid',
                                                        gridTemplateColumns:
                                                            '1fr 1fr',
                                                        gap: '18px',
                                                    }}
                                                >

                                                    <div>
                                                        <p style={{
                                                            fontSize:'11px',
                                                            color:'rgba(255,255,255,0.5)',
                                                            marginBottom:'4px'
                                                        }}>
                                                            ATTENDEE
                                                        </p>

                                                        <h4>{user?.name}</h4>
                                                    </div>

                                                    <div>
                                                        <p style={{
                                                            fontSize:'11px',
                                                            color:'rgba(255,255,255,0.5)',
                                                            marginBottom:'4px'
                                                        }}>
                                                            TICKET TYPE
                                                        </p>

                                                        <h4>
                                                            {selectedTicket.ticketType.toUpperCase()}
                                                        </h4>
                                                    </div>

                                                    <div>
                                                        <p style={{
                                                            fontSize:'11px',
                                                            color:'rgba(255,255,255,0.5)',
                                                            marginBottom:'4px'
                                                        }}>
                                                            EVENT DATE
                                                        </p>

                                                        <h4>
                                                            {
                                                                selectedTicket.expo?.startDate
                                                                    ? new Date(
                                                                          selectedTicket.expo.startDate
                                                                      ).toLocaleDateString()
                                                                    : 'N/A'
                                                            }
                                                        </h4>
                                                    </div>

                                                    <div>
                                                        <p style={{
                                                            fontSize:'11px',
                                                            color:'rgba(255,255,255,0.5)',
                                                            marginBottom:'4px'
                                                        }}>
                                                            TICKET CODE
                                                        </p>

                                                        <h4>
                                                            {selectedTicket.ticketCode}
                                                        </h4>
                                                    </div>

                                                </div>

                                            </div>

                                            {/* FOOTER */}

                                            <div
                                                style={{
                                                    padding: '24px 28px',
                                                    borderTop:
                                                        '1px dashed rgba(255,255,255,0.15)',
                                                    display: 'flex',
                                                    justifyContent:
                                                        'space-between',
                                                    alignItems: 'center',
                                                }}
                                            >

                                                <div>

                                                    <div
                                                        style={{
                                                            background: 'white',
                                                            padding: '8px',
                                                            borderRadius: '14px',
                                                        }}
                                                    >

                                                        <img
                                                            src={generateQRCode(
                                                                selectedTicket
                                                            )}
                                                            alt="QR"
                                                            style={{
                                                                width: '90px',
                                                                height: '90px',
                                                            }}
                                                        />

                                                    </div>

                                                </div>

                                                <div
                                                    style={{
                                                        textAlign: 'right',
                                                    }}
                                                >

                                                    <p
                                                        style={{
                                                            fontSize: '11px',
                                                            color:
                                                                'rgba(255,255,255,0.5)',
                                                            marginBottom: '6px',
                                                        }}
                                                    >
                                                        PASS ID
                                                    </p>

                                                    <h4
                                                        style={{
                                                            margin: 0,
                                                        }}
                                                    >
                                                        {selectedTicket._id
                                                            ?.slice(-10)
                                                            .toUpperCase()}
                                                    </h4>

                                                </div>

                                            </div>

                                        </div>

                                    </div>

                                    <button
                                        onClick={handlePrint}
                                        style={{
                                            marginTop: '18px',
                                            width: '100%',
                                            padding: '14px',
                                            border: 'none',
                                            borderRadius: '14px',
                                            background:
                                                'linear-gradient(135deg,#6366f1,#8b5cf6)',
                                            color: 'white',
                                            fontWeight: '700',
                                            fontSize: '14px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        🖨️ Print / Save Pass
                                    </button>

                                </div>
                            )
                        }

                    </div>
                )
            }

        </div>
    );
};

export default EventPass;