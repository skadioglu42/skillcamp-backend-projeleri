import { gql } from '@apollo/client';

export const EVENTS = gql`
  query Events {
    events { id title desc date from to }
  }
`;

export const EVENT = gql`
  query Event($id: ID!) {
    event(id: $id) {
      id title desc date from to
      user { id username }
      location { id name desc }
      participants { id username }
    }
  }
`;

export const EVENT_CREATED = gql`
  subscription EventCreated {
    eventCreated { id title desc date from to }
  }
`;

export const PARTICIPANT_ADDED = gql`
  subscription ParticipantAdded($event_id: ID) {
    participantAdded(event_id: $event_id) { id username }
  }
`;

export const FORM_OPTIONS = gql`
  query FormOptions {
    users { id username }
    locations { id name }
  }
`;

export const ADD_EVENT = gql`
  mutation AddEvent($data: AddEventInput!) {
    addEvent(data: $data) { id }
  }
`;
