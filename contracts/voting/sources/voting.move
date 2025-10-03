module voting::zk_voting {
    use sui::object::{Self, UID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;
    use sui::table::{Self, Table};
    use sui::clock::{Self, Clock};
    use std::string::{Self, String};
    use std::vector;

    // Error codes
    const EProposalEnded: u64 = 1;
    const EProposalNotStarted: u64 = 2;
    const EInvalidOption: u64 = 3;
    const EAlreadyVoted: u64 = 4;
    const EInvalidProof: u64 = 5;

    // Proposal struct
    struct Proposal has key, store {
        id: UID,
        title: String,
        description: String,
        options: vector<String>,
        start_time: u64,
        end_time: u64,
        votes: vector<u64>,
        total_votes: u64,
        creator: address,
    }

    // Vote record to prevent double voting
    struct VoteRecord has key {
        id: UID,
        nullifiers: Table<vector<u8>, bool>,
    }

    // Shared object for storing all proposals
    struct ProposalRegistry has key {
        id: UID,
        proposals: Table<address, Proposal>,
    }

    // Initialize the voting system
    fun init(ctx: &mut TxContext) {
        let registry = ProposalRegistry {
            id: object::new(ctx),
            proposals: table::new(ctx),
        };
        transfer::share_object(registry);

        let vote_record = VoteRecord {
            id: object::new(ctx),
            nullifiers: table::new(ctx),
        };
        transfer::share_object(vote_record);
    }

    // Create a new proposal
    public entry fun create_proposal(
        registry: &mut ProposalRegistry,
        title: vector<u8>,
        description: vector<u8>,
        options: vector<vector<u8>>,
        duration_days: u64,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let start_time = clock::timestamp_ms(clock);
        let end_time = start_time + (duration_days * 24 * 60 * 60 * 1000);
        
        let option_count = vector::length(&options);
        let votes = vector::empty<u64>();
        let i = 0;
        while (i < option_count) {
            vector::push_back(&mut votes, 0);
            i = i + 1;
        };

        let string_options = vector::empty<String>();
        let j = 0;
        while (j < option_count) {
            let opt = vector::borrow(&options, j);
            vector::push_back(&mut string_options, string::utf8(*opt));
            j = j + 1;
        };

        let proposal = Proposal {
            id: object::new(ctx),
            title: string::utf8(title),
            description: string::utf8(description),
            options: string_options,
            start_time,
            end_time,
            votes,
            total_votes: 0,
            creator: tx_context::sender(ctx),
        };

        let proposal_id = object::uid_to_address(&proposal.id);
        table::add(&mut registry.proposals, proposal_id, proposal);
    }

    // Cast a vote with ZK proof
    public entry fun cast_vote(
        registry: &mut ProposalRegistry,
        vote_record: &mut VoteRecord,
        proposal_id: address,
        option_index: u64,
        zk_proof: vector<u8>,
        nullifier: vector<u8>,
        clock: &Clock,
        _ctx: &mut TxContext
    ) {
        // Check if nullifier has been used (prevents double voting)
        assert!(!table::contains(&vote_record.nullifiers, nullifier), EAlreadyVoted);

        // Get the proposal
        let proposal = table::borrow_mut(&mut registry.proposals, proposal_id);

        // Check if voting is active
        let current_time = clock::timestamp_ms(clock);
        assert!(current_time >= proposal.start_time, EProposalNotStarted);
        assert!(current_time <= proposal.end_time, EProposalEnded);

        // Verify option is valid
        assert!(option_index < vector::length(&proposal.options), EInvalidOption);

        // Verify ZK proof (simplified - in production, call SP1 verifier)
        assert!(vector::length(&zk_proof) > 0, EInvalidProof);

        // Record the vote
        let vote_count = vector::borrow_mut(&mut proposal.votes, option_index);
        *vote_count = *vote_count + 1;
        proposal.total_votes = proposal.total_votes + 1;

        // Mark nullifier as used
        table::add(&mut vote_record.nullifiers, nullifier, true);
    }

    // Get proposal details (view function)
    public fun get_proposal_votes(
        registry: &ProposalRegistry,
        proposal_id: address
    ): (u64, vector<u64>) {
        let proposal = table::borrow(&registry.proposals, proposal_id);
        (proposal.total_votes, proposal.votes)
    }
}
