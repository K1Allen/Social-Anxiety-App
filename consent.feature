Feature: Consent Management
  As a privacy-conscious user
  So that I stay in control of how my sensitive data is used
  I want to review and toggle granular consent options before sharing information

  Background:
    Given I am a registered, logged-in user on the consent screen

  Scenario: Required consent must be granted to proceed
    Given the required consent toggle is OFF
    When I view the consent screen
    Then the Continue button should be disabled

  Scenario: Granting required consent enables continuation
    Given the required consent toggle is OFF
    When I turn ON the required consent toggle
    Then the Continue button should be enabled

  Scenario: Saving granular consent choices
    Given the required consent toggle is ON
    And the optional AI-improvement consent toggle is OFF
    When I press Continue
    Then my consent choices should be saved
    And I should be redirected to the onboarding questionnaire

  Scenario: Consent gate blocks data collection when required consent is missing
    Given I have not granted the required consent
    When the system attempts to collect questionnaire data
    Then the data collection should be blocked
