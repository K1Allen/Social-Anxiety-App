const assert = require("node:assert/strict");
const { Before, Given, When, Then } = require("@cucumber/cucumber");

Before(function () {
  this.state = {
    loggedIn: false,
    currentScreen: "login",
    requiredConsent: false,
    optionalConsent: false,
    continueDisabled: true,
    saved: false,
    savedChoices: null,
    questionnaireBlocked: false,
  };
});

Given("I am a registered, logged-in user on the consent screen", function () {
  this.state.loggedIn = true;
  this.state.currentScreen = "consent";
});

Given("the required consent toggle is OFF", function () {
  this.state.requiredConsent = false;
  this.state.continueDisabled = true;
});

Given("the required consent toggle is ON", function () {
  this.state.requiredConsent = true;
  this.state.continueDisabled = false;
});

Given("the optional AI-improvement consent toggle is OFF", function () {
  this.state.optionalConsent = false;
});

Given("I have not granted the required consent", function () {
  this.state.requiredConsent = false;
});

When("I view the consent screen", function () {
  this.state.currentScreen = "consent";
  this.state.continueDisabled = !this.state.requiredConsent;
});

When("I turn ON the required consent toggle", function () {
  this.state.requiredConsent = true;
  this.state.continueDisabled = false;
});

When("I press Continue", function () {
  if (!this.state.requiredConsent) {
    this.state.continueDisabled = true;
    return;
  }

  this.state.saved = true;
  this.state.savedChoices = {
    requiredConsent: this.state.requiredConsent,
    optionalConsent: this.state.optionalConsent,
  };
  this.state.currentScreen = "questionnaire";
});

When("the system attempts to collect questionnaire data", function () {
  this.state.questionnaireBlocked = !this.state.requiredConsent;
});

Then("the Continue button should be disabled", function () {
  assert.equal(this.state.continueDisabled, true);
});

Then("the Continue button should be enabled", function () {
  assert.equal(this.state.continueDisabled, false);
});

Then("my consent choices should be saved", function () {
  assert.equal(this.state.saved, true);
  assert.deepEqual(this.state.savedChoices, {
    requiredConsent: true,
    optionalConsent: false,
  });
});

Then("I should be redirected to the onboarding questionnaire", function () {
  assert.equal(this.state.currentScreen, "questionnaire");
});

Then("the data collection should be blocked", function () {
  assert.equal(this.state.questionnaireBlocked, true);
});
